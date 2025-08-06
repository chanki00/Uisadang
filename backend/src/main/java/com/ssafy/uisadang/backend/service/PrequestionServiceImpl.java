package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Prequestion;
import com.ssafy.uisadang.backend.dto.PrequestionDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.PrequestionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrequestionServiceImpl implements PrequestionService {

    private final PrequestionRepository prequestionRepository;
    private final MeetingRepository meetingRepository;

    // 파일을 업로드할 디렉토리 경로 (application.properties 등에서 관리하는 것이 좋음)
    private final String uploadDir = "uploads/prequestions/";

    @Override
    @Transactional
    public PrequestionDto createPrequestion(PrequestionDto dto, MultipartFile file) throws IOException {
        // 1. 파일 처리 로직
        String fileName = null;
        String filePath = null;

        if (file != null && !file.isEmpty()) {
            // 중복을 피하기 위해 고유한 파일명 생성
            fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path uploadPath = Paths.get(uploadDir);

            // 디렉토리가 없으면 생성
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            filePath = uploadPath.resolve(fileName).toString();
            file.transferTo(Path.of(filePath)); // 파일 저장

            dto.setFileName(file.getOriginalFilename()); // 원본 파일명 저장
            dto.setFilePath(filePath);                   // 저장된 전체 경로 저장
        } else {
            throw new IllegalArgumentException("질문 첨부 파일은 필수입니다.");
        }

        // 2. DTO를 엔티티로 변환
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        Prequestion prequestion = convertToEntity(dto, meeting);
        Prequestion savedPrequestion = prequestionRepository.save(prequestion);

        // 3. 저장된 엔티티를 다시 DTO로 변환하여 반환
        return convertToDto(savedPrequestion);
    }

    @Override
    @Transactional(readOnly = true)
    public PrequestionDto getPrequestionById(Long id) {
        Prequestion prequestion = prequestionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("사전 질문을 찾을 수 없습니다. ID: " + id));
        return convertToDto(prequestion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrequestionDto> getPquestionsByMeetingId(Long meetingId) {
        List<Prequestion> prequestions = prequestionRepository.findByMeetingId(meetingId);
        return prequestions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deletePrequestion(Long id) {
        Prequestion prequestion = prequestionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 사전 질문을 찾을 수 없습니다. ID: " + id));

        // (선택) 파일 시스템에 저장된 실제 파일도 삭제하는 로직
        try {
            if (prequestion.getFilePath() != null) {
                Files.deleteIfExists(Paths.get(prequestion.getFilePath()));
            }
        } catch (IOException e) {
            // 로그를 남기고 DB 삭제는 계속 진행하거나, 예외를 다시 던질 수 있음
            System.err.println("파일 삭제 실패: " + prequestion.getFilePath());
        }

        prequestionRepository.deleteById(id);
    }

    // --- Private Helper Methods for Conversion ---

    private PrequestionDto convertToDto(Prequestion entity) {
        return PrequestionDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .jujuNum(entity.getJujuNum())
                .questionTitle(entity.getQuestionTitle())
                .questionContent(entity.getQuestionContent())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }

    private Prequestion convertToEntity(PrequestionDto dto, Meeting meeting) {
        return Prequestion.builder()
                .meeting(meeting)
                .jujuNum(dto.getJujuNum())
                .questionTitle(dto.getQuestionTitle())
                .questionContent(dto.getQuestionContent())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
