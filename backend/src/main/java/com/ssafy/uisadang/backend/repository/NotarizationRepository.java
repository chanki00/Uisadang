package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Notarization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotarizationRepository extends JpaRepository<Notarization, Long> {

    // 특정 총회(meeting)에 속한 모든 공증위임장 조회
    List<Notarization> findByMeetingId(Long meetingId);
}
