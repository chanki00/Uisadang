package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.SplitVoteRelationship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SplitVoteRelationshipRepository extends JpaRepository<SplitVoteRelationship, Long> {
    @Query("""
    SELECT svr FROM SplitVoteRelationship svr
    JOIN svr.splitVote sv
    WHERE sv.meeting.id = :meetingId
""")
    List<SplitVoteRelationship> findAllByMeetingId(@Param("meetingId") Long meetingId);

    @Query("""
    SELECT svr FROM SplitVoteRelationship svr
    JOIN svr.splitVote sv
    WHERE sv.meeting.id = :meetingId AND svr.jujuNum = :jujuNum
""")
    List<SplitVoteRelationship> findAllByMeetingIdAndJujuNum(@Param("meetingId") Long meetingId,
                                                             @Param("jujuNum") String jujuNum);
}
