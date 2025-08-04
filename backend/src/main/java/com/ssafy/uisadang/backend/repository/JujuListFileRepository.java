package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.JujuListFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JujuListFileRepository extends JpaRepository<JujuListFile, Long> {
    List<JujuListFile> findByMeetingId(Long meetingId);
}
