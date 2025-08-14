package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.MeetingJuju;
import com.ssafy.uisadang.backend.id.MeetingJujuId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingJujuRepository extends JpaRepository<MeetingJuju, MeetingJujuId> {
    Optional<MeetingJuju> findByJujuNum(String jujuNum);
    List<MeetingJuju> findAllByMeeting_Id(Long meetingId);
    List<MeetingJuju> findAllByMember_Id(Long memberId);
    MeetingJuju findByMeeting_IdAndMember_Id(Long meetingId, Long memberId);
    Boolean existsByMeeting_IdAndMember_Id(Long meetingId, Long memberId);
}
