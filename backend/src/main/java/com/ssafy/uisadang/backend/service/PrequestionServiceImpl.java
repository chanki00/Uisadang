package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Prequestion;
import com.ssafy.uisadang.backend.dto.PrequestionDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.PrequestionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
// import com.ssafy.uisadang.backend.util.FileUtil; // 파일 처리 유틸리티가 있다면 주입

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrequestionServiceImpl implements PrequestionService {

    private final PrequestionRepository prequestionRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository; // MemberRepository 의존성 추가
    // private final FileUtil fileUtil; // 파일 처리를 위한 유틸 클래스 (가정)

    @Override
    @Transactional
    public PrequestionDto createPrequestion(PrequestionDto dto, Long submitterId, MultipartFile file) {
        // 1. 연관 엔티티 조회 (제출자 정보 포함)
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. DTO를 엔티티로 변환
        Prequestion prequestion = convertToEntity(dto, meeting, submitter);

        // 3. 파일 처리 로직 (파일이 존재할 경우)
        if (file != null && !file.isEmpty()) {
            // String originalFileName = file.getOriginalFilename();
            // String storedFilePath = fileUtil.upload(file, "prequestion-files"); // 예시: 파일 저장 및 경로 반환
            // prequestion.setFileName(originalFileName);
            // prequestion.setFilePath(storedFilePath);
            prequestion.setFileName(dto.getFileName());
            prequestion.setFilePath(dto.getFilePath());
        }

        // 4. 엔티티 저장
        Prequestion savedPrequestion = prequestionRepository.save(prequestion);

        // 5. 저장된 엔티티를 DTO로 변환하여 반환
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

    // --- 인터페이스에 추가된 메소드 구현 ---
    @Override
    @Transactional(readOnly = true)
    public List<PrequestionDto> getPquestionsBySubmitterId(Long submitterId) {
        List<Prequestion> prequestions = prequestionRepository.findBySubmitterId(submitterId);
        return prequestions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deletePrequestion(Long id) {
        Prequestion prequestion = prequestionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 사전 질문을 찾을 수 없습니다. ID: " + id));

        // 실제 파일 삭제 로직은 파일 서비스에 위임하는 것이 좋습니다.
        // if (prequestion.getFilePath() != null && !prequestion.getFilePath().isEmpty()) {
        //     fileUtil.delete(prequestion.getFilePath());
        // }

        prequestionRepository.deleteById(id);
    }

    // --- private 헬퍼 메서드 (수정됨) ---

    private PrequestionDto convertToDto(Prequestion entity) {
        return PrequestionDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .submitterId(entity.getSubmitter().getId()) // submitterId 추가
                .jujuNum(entity.getJujuNum())
                .questionTitle(entity.getQuestionTitle())
                .questionContent(entity.getQuestionContent())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }

    private Prequestion convertToEntity(PrequestionDto dto, Meeting meeting, Member submitter) {
        return Prequestion.builder()
                .meeting(meeting)
                .submitter(submitter) // submitter 추가
                .jujuNum(dto.getJujuNum())
                .questionTitle(dto.getQuestionTitle())
                .questionContent(dto.getQuestionContent())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
