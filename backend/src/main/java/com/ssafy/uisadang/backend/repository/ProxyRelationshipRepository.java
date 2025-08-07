package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProxyRelationshipRepository extends JpaRepository<ProxyRelationship, Long> {
    @Query("""
        SELECT pr FROM ProxyRelationship pr
        JOIN pr.electronicProxy ep
        WHERE ep.meeting.id = :meetingId
    """)
    List<ProxyRelationship> findAllByMeetingId(@Param("meetingId") Long meetingId);
}
