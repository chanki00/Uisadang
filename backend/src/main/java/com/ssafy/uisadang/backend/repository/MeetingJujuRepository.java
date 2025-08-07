package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.MeetingJuju;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingJujuRepository extends JpaRepository<MeetingJuju,Long> {
    Optional<MeetingJuju> findByJujuNum(String jujuNum);
    List<MeetingJuju> findAllByMeetingId(Long meetingId);
    List<MeetingJuju> findAllByMemberId(Long memberId);
    MeetingJuju findByMeetingIdAndMemberId(Long meetingId, Long memberId);
    Boolean existsByMeetingIdAndMemberId(Long meetingId, Long memberId);
}
