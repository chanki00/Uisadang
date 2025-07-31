package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.MeetingJuju;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MeetingJujuRepository extends JpaRepository<MeetingJuju,Long> {
    Optional<MeetingJuju> findByJujuNum(String jujuNum);
}
