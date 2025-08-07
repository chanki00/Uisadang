package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Related;
import com.ssafy.uisadang.backend.dto.RelatedDto;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.RelatedRepository;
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
public class RelatedServiceImpl implements RelatedService {

    private final RelatedRepository relatedRepository; // 변수명 수정
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final MemberRepository memberRepository; // MemberRepository 의존성 추가
    // private final FileUtil fileUtil; // 파일 처리를 위한 유틸 클래스 (가정)

    @Override
    @Transactional
    public RelatedDto createRelated(RelatedDto dto, Long submitterId, MultipartFile file) {
        // 1. 연관 엔티티 조회
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Agenda agenda = agendaRepository.findById(dto.getAgendaId())
                .orElseThrow(() -> new EntityNotFoundException("안건을 찾을 수 없습니다. ID: " + dto.getAgendaId()));

        // 2. DTO를 엔티티로 변환
        Related related = convertToEntity(dto, meeting, agenda, submitter);

        // 3. 파일 처리 로직 (파일이 존재할 경우)
        if (file != null && !file.isEmpty()) {
            // String originalFileName = file.getOriginalFilename();
            // String storedFilePath = fileUtil.upload(file, "related-files"); // 예시: 파일을 저장하고 경로 반환
            // related.setFileName(originalFileName);
            // related.setFilePath(storedFilePath);
            // DTO로부터 파일명, 경로를 받는다면 아래와 같이 설정
            related.setFileName(dto.getFileName());
            related.setFilePath(dto.getFilePath());
        }

        // 4. 엔티티 저장
        Related savedRelated = relatedRepository.save(related);

        // 5. 저장된 엔티티를 DTO로 변환하여 반환
        return convertToDto(savedRelated);
    }

    @Override
    @Transactional(readOnly = true)
    public RelatedDto getRelatedById(Long id) {
        Related related = relatedRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("이해관계자 신고를 찾을 수 없습니다. ID: " + id));
        return convertToDto(related);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RelatedDto> getRelatedByMeetingId(Long meetingId) {
        List<Related> relatedList = relatedRepository.findByMeetingId(meetingId);
        return relatedList.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RelatedDto> getRelatedByAgendaId(Long agendaId) {
        List<Related> relatedList = relatedRepository.findByAgendaId(agendaId);
        return relatedList.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RelatedDto> getRelatedByJujuNum(String jujuNum) {
        List<Related> relatedList = relatedRepository.findByJujuNum(jujuNum);
        return relatedList.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // --- 인터페이스에 추가된 메소드 구현 ---
    @Override
    @Transactional(readOnly = true)
    public List<RelatedDto> getRelatedBySubmitterId(Long submitterId) {
        List<Related> relatedList = relatedRepository.findBySubmitterId(submitterId);
        return relatedList.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteRelated(Long id) {
        if (!relatedRepository.existsById(id)) {
            throw new EntityNotFoundException("삭제할 신고를 찾을 수 없습니다. ID: " + id);
        }
        relatedRepository.deleteById(id);
    }

    // --- Private Helper Methods (수정됨) ---

    private RelatedDto convertToDto(Related entity) {
        return RelatedDto.builder()
                .id(entity.getId())
                .agendaId(entity.getAgenda().getId())
                .meetingId(entity.getMeeting().getId())
                .submitterId(entity.getSubmitter().getId()) // submitterId 추가
                .jujuNum(entity.getJujuNum())
                .reason(entity.getReason())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath()) // filePath 추가
                .build();
    }

    private Related convertToEntity(RelatedDto dto, Meeting meeting, Agenda agenda, Member submitter) {
        return Related.builder()
                .agenda(agenda)
                .meeting(meeting)
                .submitter(submitter) // submitter 추가
                .jujuNum(dto.getJujuNum())
                .reason(dto.getReason())
                .fileName(dto.getFileName()) // DTO에 fileName이 있다면 설정
                .filePath(dto.getFilePath()) // DTO에 filePath가 있다면 설정
                .build();
    }
}
