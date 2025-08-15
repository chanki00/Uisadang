package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.AgendaJuju;
import com.ssafy.uisadang.backend.id.AgendaJujuId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgendaJujuRepository extends JpaRepository<AgendaJuju, AgendaJujuId> {
    @Query("select aj from AgendaJuju aj where aj.id in :ids")
    List<AgendaJuju> findAllByIdIn(@Param("ids") List<AgendaJujuId> ids);
    List<AgendaJuju> findAllByMeeting_IdAndJujuNum(Long meetingId, String jujuNum);
    List<AgendaJuju> findAllByMeeting_Id(Long meetingId);
    List<AgendaJuju> findByMeeting_IdAndMember_Id(Long meetingId, Long memberId);
}
