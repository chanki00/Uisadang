package com.ssafy.uisadang.backend.ai.repository;

import com.ssafy.uisadang.backend.ai.domain.MeetingLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MeetingLogRepository extends MongoRepository<MeetingLog, String> {
    Optional<MeetingLog> findByRoomName(String roomName);
}
