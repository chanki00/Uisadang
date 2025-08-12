package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.PrequestionStatus;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Prequestion;
import com.ssafy.uisadang.backend.dto.PrequestionDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.PrequestionRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PrequestionServiceImpl implements PrequestionService {

    private final PrequestionRepository prequestionRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    @Override
    @Transactional
    public PrequestionDto createPrequestion(PrequestionDto dto, Long submitterId) {
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        Prequestion prequestion = convertToEntity(dto, meeting, submitter);
        Prequestion savedPrequestion = prequestionRepository.save(prequestion);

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
    public List<PrequestionDto> getPrequestionsByMeetingId(Long meetingId) {
        if (!meetingRepository.existsById(meetingId)) {
            throw new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + meetingId);
        }
        List<Prequestion> prequestions = prequestionRepository.findByMeetingId(meetingId);
        return prequestions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrequestionDto> getPrequestionsBySubmitterId(Long submitterId) {
        // findBySubmitterId 메서드가 PrequestionRepository에 정의되어 있어야 합니다.
        List<Prequestion> prequestions = prequestionRepository.findBySubmitterId(submitterId);
        return prequestions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PrequestionDto updatePrequestionStatus(Long prequestionId, PrequestionStatus status, String rejectReason) {
        Prequestion prequestion = prequestionRepository.findById(prequestionId)
                .orElseThrow(() -> new EntityNotFoundException("사전 질문을 찾을 수 없습니다. ID: " + prequestionId));

        prequestion.setStatus(status);
        prequestion.setRejectReason(status == PrequestionStatus.반려 ? rejectReason : null);

        // @Transactional에 의해 변경 감지(Dirty Checking)가 동작하므로 save 호출은 불필요합니다.
        return convertToDto(prequestion);
    }

    @Override
    @Transactional
    public void deletePrequestion(Long id, Long currentUserId) {
        Prequestion prequestion = prequestionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 사전 질문을 찾을 수 없습니다. ID: " + id));

        // --- [수정] Null-safe한 권한 확인 로직 ---
        Member submitter = prequestion.getSubmitter();
        // 제출자가 없거나(ON DELETE SET NULL 정책으로 인해 null이 될 수 있음),
        // 현재 사용자가 제출자가 아니면 권한 없음 예외를 발생시킵니다.
        if (submitter == null || !submitter.getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 사전 질문을 삭제할 권한이 없습니다.");
        }
        prequestionRepository.delete(prequestion);
    }

    // --- private 헬퍼 메서드 ---

    private PrequestionDto convertToDto(Prequestion entity) {
        // ON DELETE SET NULL 정책에 의해 submitter가 null일 수 있으므로 안전하게 ID를 추출합니다.
        Long submitterId = (entity.getSubmitter() != null) ? entity.getSubmitter().getId() : null;

        return PrequestionDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .submitterId(submitterId)
                .jujuNum(entity.getJujuNum())
                .questionTitle(entity.getQuestionTitle())
                .questionContent(entity.getQuestionContent())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .status(entity.getStatus())
                .rejectReason(entity.getRejectReason())
                .build();
    }

    private Prequestion convertToEntity(PrequestionDto dto, Meeting meeting, Member submitter) {
        Prequestion prequestion = Prequestion.builder()
                .meeting(meeting)
                .submitter(submitter)
                .jujuNum(dto.getJujuNum())
                .questionTitle(dto.getQuestionTitle())
                .questionContent(dto.getQuestionContent())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();

        // 엔티티에 @Builder.Default가 설정되어 있어, 생성 시 status는 자동으로 '대기'가 됩니다.
        // 만약 DTO에 status 값이 명시적으로 있다면 그 값을 사용합니다 (수정 로직 등에서 활용 가능).
        if (dto.getStatus() != null) {
            prequestion.setStatus(dto.getStatus());
        }
        return prequestion;
    }
}
