package com.ssafy.uisadang.backend.GeneralMeeting.repository;

import com.ssafy.uisadang.backend.GeneralMeeting.entity.GeneralMeetingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;


@Repository
public interface GeneralMeetingRepository extends JpaRepository<GeneralMeetingEntity, Long> {
    List<GeneralMeetingEntity> findByDatetimeAfterOrderByDatetimeAsc(LocalDateTime datetime, Pageable pageable);
}
