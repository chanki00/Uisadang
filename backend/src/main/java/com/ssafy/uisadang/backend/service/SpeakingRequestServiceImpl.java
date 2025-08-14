package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.SpeakingStatus;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.SpeakingRequest;
import com.ssafy.uisadang.backend.dto.SpeakingRequestDto; // [수정] 올바른 DTO import
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.SpeakingRequestRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SpeakingRequestServiceImpl implements SpeakingRequestService {

    private final SpeakingRequestRepository speakingRequestRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    @Override
    public SpeakingRequestDto createRequest(Long meetingId, Long memberId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new EntityNotFoundException("회의를 찾을 수 없습니다."));
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다."));

        // speakingRequestRepository.findByMeetingAndMember(meeting, member).ifPresent(req -> {
        //     throw new IllegalStateException("이미 발언 요청이 존재합니다.");
        // });

        SpeakingRequest newRequest = new SpeakingRequest(meeting, member);
        SpeakingRequest savedRequest = speakingRequestRepository.save(newRequest);

        // 이제 DTO의 from 메소드가 존재하므로 정상 동작
        return SpeakingRequestDto.from(savedRequest);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SpeakingRequestDto> getAllRequestsByMeeting(Long meetingId) {
        List<SpeakingRequest> requests = speakingRequestRepository.findByMeetingIdOrderByRequestedAtAsc(meetingId);
        return requests.stream()
                .map(SpeakingRequestDto::from) // 정상 동작
                .collect(Collectors.toList());
    }

    @Override
    public SpeakingRequestDto updateStatus(Long requestId, SpeakingStatus newStatus, Long adminMemberId) {
        SpeakingRequest request = speakingRequestRepository.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("발언 요청을 찾을 수 없습니다."));

        // TODO: 권한 체크 로직

        // 이제 엔티티에 메소드가 존재하므로 정상 동작
        switch (newStatus) {
            case 승인 -> request.approve();
            case 거부 -> request.reject();
            case 종료 -> request.finish();
            default -> throw new IllegalArgumentException("유효하지 않은 상태 값입니다.");
        }

        // [수정] 반환 타입을 SpeakingRequestDto로 통일
        return SpeakingRequestDto.from(request);
    }

    @Override
    public void deleteRequest(Long requestId, Long memberId) {
        SpeakingRequest request = speakingRequestRepository.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("발언 요청을 찾을 수 없습니다."));

        if (!request.getMember().getId().equals(memberId)) {
            throw new AccessDeniedException("자신의 발언 요청만 취소할 수 있습니다.");
        }

        speakingRequestRepository.delete(request);
    }
}
