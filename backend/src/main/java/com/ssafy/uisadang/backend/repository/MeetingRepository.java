package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.domain.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;


@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findByDatetimeAfterOrderByDatetimeAsc(LocalDateTime datetime, Pageable pageable);
    List<Meeting> findByStatus(MeetingStatus status);
    List<Meeting> findByHostId(Long hostId);

}
