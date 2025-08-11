package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.SpeakingRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SpeakingRequestRepository extends JpaRepository<SpeakingRequest, Long> {

    // 특정 회의의 모든 발언 요청을 조회 (요청 시간 순으로 정렬)
    List<SpeakingRequest> findByMeetingIdOrderByRequestedAtAsc(Long meetingId);

    // 특정 회의에서 특정 회원의 발언 요청이 있는지 확인
    Optional<SpeakingRequest> findByMeetingAndMember(Meeting meeting, Member member);
}
