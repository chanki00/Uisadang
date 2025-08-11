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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
// import org.springframework.web.multipart.MultipartFile; // 더 이상 필요 없으므로 제거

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
        // 1. 연관 엔티티 조회
        Member submitter = memberRepository.findById(submitterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + submitterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. DTO를 엔티티로 변환 (파일 정보는 DTO에 이미 담겨 있음)
        Prequestion prequestion = convertToEntity(dto, meeting, submitter);

        // 3. 물리적인 파일 처리 로직이 완전히 사라짐.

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
    public List<PrequestionDto> getPquestionsBySubmitterId(Long submitterId) {
        List<Prequestion> prequestions = prequestionRepository.findBySubmitterId(submitterId);
        return prequestions.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deletePrequestion(Long id, Long currentUserId) { // 1. currentUserId 파라미터 추가
        // 2. 삭제할 사전 질문을 DB에서 조회
        Prequestion prequestion = prequestionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 사전 질문을 찾을 수 없습니다. ID: " + id));

        // 3. (핵심) 현재 로그인한 사용자가 질문의 작성자인지 권한 확인
        if (!prequestion.getSubmitter().getId().equals(currentUserId)) {
            // 작성자가 아니면 AccessDeniedException을 발생시켜 작업 중단
            throw new AccessDeniedException("이 질문을 삭제할 권한이 없습니다.");
        }

        // 4. 권한이 확인된 경우에만 삭제 로직 수행
        prequestionRepository.delete(prequestion);
    }

    // --- private 헬퍼 메서드 (변경 없음) ---

    private PrequestionDto convertToDto(Prequestion entity) {
        // submitter가 null일 수 있는 경우를 대비 (ON DELETE SET NULL 정책 등)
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
                .build();
    }

    private Prequestion convertToEntity(PrequestionDto dto, Meeting meeting, Member submitter) {
        return Prequestion.builder()
                .meeting(meeting)
                .submitter(submitter)
                .jujuNum(dto.getJujuNum())
                .questionTitle(dto.getQuestionTitle())
                .questionContent(dto.getQuestionContent())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
