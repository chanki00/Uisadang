package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.RelatedJuju;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RelatedJujuRepository extends JpaRepository<RelatedJuju, Long> {
    @Query("""
    SELECT rj FROM RelatedJuju rj
    JOIN rj.related r
    WHERE r.meeting.id = :meetingId
""")
    List<RelatedJuju> findAllByMeetingId(@Param("meetingId") Long meetingId);

    @Query("""
    SELECT rj FROM RelatedJuju rj
    JOIN rj.related r
    WHERE r.meeting.id = :meetingId AND rj.jujuNum = :jujuNum
""")
    List<RelatedJuju> findAllByMeetingIdAndJujuNum(@Param("meetingId") Long meetingId,
                                                   @Param("jujuNum") String jujuNum);

    @Query("""
        SELECT rj FROM RelatedJuju rj
        JOIN rj.related r
        WHERE r.meeting.id = :meetingId
          AND r.agenda.id = :agendaId
          AND rj.jujuNum = :jujuNum
    """)
    RelatedJuju findByMeetingIdAndAgendaIdAndJujuNum(
            @Param("meetingId") Long meetingId,
            @Param("agendaId") Long agendaId,
            @Param("jujuNum") String jujuNum);
}
