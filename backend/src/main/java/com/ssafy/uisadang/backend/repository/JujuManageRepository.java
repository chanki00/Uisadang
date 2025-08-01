package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Juju;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JujuManageRepository extends JpaRepository<Juju, Long> {
    Optional<Juju> findByJujuNum(String jujuNum);
    List<Juju> findAllByMeetingId(Long meeting_id);
}
