package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.dto.MyAgendaResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgendaRepository extends JpaRepository<Agenda, Long> {
    List<Agenda> findAllByMeetingId(Long meetingId);

    @Query("""
        select new com.ssafy.uisadang.backend.dto.MyAgendaResponse(
            a.title,
            coalesce(v.approval, 0),
            coalesce(v.opposite, 0),
            coalesce(v.abstain, 0)
        )
        from Agenda a
        left join Vote v
               on v.agendaId = a.id
              and v.memberId = :memberId
        where a.meeting.id = :meetingId
        order by a.id
    """)
    List<MyAgendaResponse> findMyAgendaResponses(@Param("memberId") Long memberId,
                                                 @Param("meetingId") Long meetingId);
    List<Agenda> findByMeeting_Id(Long meetingId);
}
