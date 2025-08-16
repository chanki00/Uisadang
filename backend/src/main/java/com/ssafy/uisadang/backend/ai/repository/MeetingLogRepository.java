package com.ssafy.uisadang.backend.ai.repository;

import com.ssafy.uisadang.backend.domain.MeetingLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface MeetingLogRepository extends MongoRepository<MeetingLog, String> {
    // roomName을 이용해 MeetingLog를 조회하는 메서드
    Optional<MeetingLog> findByRoomName(String roomName);
}
