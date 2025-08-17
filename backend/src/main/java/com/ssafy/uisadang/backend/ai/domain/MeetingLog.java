package com.ssafy.uisadang.backend.ai.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Data
@Document(collection = "meeting_logs") // MongoDB 컬렉션 이름 지정
@Builder // MeetingLog 빌더 패턴 사용 시
@NoArgsConstructor
@AllArgsConstructor
public class MeetingLog {

    @Id // MongoDB 문서의 _id 필드에 매핑
    private String id;

    private String roomName; // 방 이름 (유니크 보장)
    private Long createdAt; // 회의 시작 시간 (Unix timestamp seconds)
    private Long finishedAt; // 회의 종료 시간 (Unix timestamp seconds)
    private String status; // 회의 상태 (예: "진행중", "종료")

    // 참가자 입장/퇴장 기록 리스트
    private List<ParticipantHistory> participants;

    // 회의 중 발생한 주요 이벤트 타임라인 리스트
    private List<EventDetail> eventTimeline;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder // ParticipantHistory 빌더 패턴 사용 시
    public static class ParticipantHistory {
        private String identity; // 참가자 ID
        private Long joinedAt; // 입장 시간 (Unix timestamp seconds)
        private Long leftAt; // 퇴장 시간 (Unix timestamp seconds) (nullable)
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder // EventDetail 빌더 패턴 사용 시
    public static class EventDetail {
        private String event; // 이벤트 종류 (예: "track_published")
        private String participantIdentity; // 관련 참가자 ID
        private String trackSource; // 트랙 소스 (예: "MICROPHONE", "CAMERA")
        private Long timestamp; // 이벤트 발생 시간 (Unix timestamp seconds)
    }
}
