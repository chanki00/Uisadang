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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationAdapter;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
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
    private final MemberRepository memberRepository;
    private final FileService fileService;

    @Override
    @Transactional
    public RelatedDto createRelated(RelatedDto dto, Long submitterId) {
        // 1. 연관 엔티티 조회
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Agenda agenda = agendaRepository.findById(dto.getAgendaId())
                .orElseThrow(() -> new EntityNotFoundException("안건을 찾을 수 없습니다. ID: " + dto.getAgendaId()));

        // 2. convertToEntity 헬퍼 메소드를 사용하여 엔티티로 변환
        Related related = convertToEntity(dto, meeting, agenda, submitter);

        // 3. 엔티티 저장
        Related savedRelated = relatedRepository.save(related);

        // 4. convertToDto 헬퍼 메소드를 사용하여 DTO로 변환 후 반환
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
    public void deleteRelated(Long id, Long currentUserId) {
        // 1. 삭제할 신고를 DB에서 조회합니다.
        Related related = relatedRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 신고를 찾을 수 없습니다. ID: " + id));

        // 2. 현재 로그인한 사용자가 신고의 작성자인지 권한을 확인합니다.
        if (!related.getSubmitter().getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 신고를 삭제할 권한이 없습니다.");
        }

        // 3. DB에서 엔티티가 삭제되기 전에 파일 경로(S3에 저장된 파일명)를 미리 가져옵니다.
        // (※ Related 엔티티에 getFilePath()와 같은 파일 경로를 반환하는 메서드가 있다고 가정합니다.)
        String storedFileName = related.getFilePath();

        // 4. 데이터베이스에서 Related 엔티티를 삭제합니다.
        relatedRepository.delete(related);

        // 5. 파일 경로가 존재할 경우, DB 트랜잭션이 성공적으로 커밋된 후에 S3 파일 삭제를 실행합니다.
        //    이 방식을 통해 DB 삭제가 실패하면 파일도 삭제되지 않아 데이터 불일치를 막을 수 있습니다.
        if (StringUtils.hasText(storedFileName)) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronizationAdapter() {
                @Override
                public void afterCommit() {
                    // FileService를 통해 S3에 저장된 실제 파일을 삭제합니다.
                    fileService.deleteFile(storedFileName);
                }
            });
        }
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
