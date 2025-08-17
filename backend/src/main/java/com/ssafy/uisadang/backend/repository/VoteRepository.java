package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    @Modifying
    @Query(value = """
    INSERT INTO vote (meeting_id, agenda_id, member_id, approval, opposite, abstain, created_at)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
    ON CONFLICT (member_id, meeting_id, agenda_id)
    DO UPDATE SET
      approval   = EXCLUDED.approval,
      opposite   = EXCLUDED.opposite,
      abstain    = EXCLUDED.abstain,
      created_at = EXCLUDED.created_at
    """, nativeQuery = true)
    void upsertMemberVote(Long meetingId, Long agendaId, Long memberId, Long approval, Long opposite,
                          Long abstain, LocalDateTime createdAt);

    Vote findByMemberIdAndAgendaId(Long memberId, Long agendaId);

    @Query(value = """
    SELECT 
        member_id AS memberId,
        approval,
        opposite,
        abstain
    FROM vote
    WHERE agenda_id = :agendaId
""", nativeQuery = true)
    List<Map<String, Object>> findPreVotesByAgendaId(Long agendaId);

    @Query("""
SELECT COALESCE(SUM(v.approval + v.opposite + v.abstain), 0)
FROM Vote v
WHERE v.meetingId = :meetingId
""")
    Long sumParticipationByMeetingId(@Param("meetingId") Long meetingId);

    @Query("""
SELECT COALESCE(SUM(v.approval + v.opposite + v.abstain), 0)
FROM Vote v
WHERE v.agendaId = :agendaId
""")
    Long sumParticipationByAgendaId(@Param("agendaId") Long agendaId);
}
