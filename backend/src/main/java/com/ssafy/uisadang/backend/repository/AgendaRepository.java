package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Agenda;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgendaRepository extends JpaRepository<Agenda, Long> {
    List<Agenda> findAllByMeetingId(Long meetingId);
}
