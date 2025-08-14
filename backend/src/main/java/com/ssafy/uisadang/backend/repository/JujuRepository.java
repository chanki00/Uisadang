package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Juju;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JujuRepository extends JpaRepository<Juju, Long> {
    Optional<Juju> findByMeetingIdAndJujuNum(Long meetingId, String jujuNum);
    List<Juju> findAllByMeetingId(Long meetingId);
    void deleteAllByMeetingId(Long meetingId);
}
