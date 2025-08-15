package com.ssafy.uisadang.backend.domain;

import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;

@Data
@Document(collection = "meeting_logs") // "meeting_logs" 컬렉션에 저장됩니다.
public class MeetingLog {

    @Id
    private String id; // MongoDB가 자동으로 생성하는 고유 ID

    @Indexed(unique = true) // 이 필드는 고유하며, 검색 속도를 높이기 위해 인덱싱됩니다.
    private String roomName;

    private Long createdAt;   // 회의 시작 시간 (타임스탬프)
    private Long finishedAt;  // 회의 종료 시간 (타임스탬프)
    private String status;      // 회의 상태 (예: "진행중", "종료")

    // 회의에 참여한 모든 참가자의 입장/퇴장 기록을 담는 리스트
    private List<ParticipantHistory> participants = new ArrayList<>();

    // 회의 중 발생한 주요 이벤트(발언, 공유 등)를 시간 순으로 기록하는 리스트
    private List<EventDetail> eventTimeline = new ArrayList<>();

    /**
     * 참가자의 출입 기록을 나타내는 중첩 클래스
     */
    @Data
    @Builder // 빌더 패턴을 사용하여 객체를 쉽게 생성할 수 있습니다.
    public static class ParticipantHistory {
        private String identity; // 참가자 ID 또는 이름
        private Long joinedAt;   // 입장 시간
        private Long leftAt;     // 퇴장 시간
    }

    /**
     * 회의 타임라인에 기록될 개별 이벤트를 나타내는 중첩 클래스
     */
    @Data
    @Builder
    public static class EventDetail {
        private String event;               // 이벤트 종류 (예: "track_published")
        private String participantIdentity; // 이벤트를 발생시킨 참가자
        private String trackSource;         // 트랙 종류 (예: "MICROPHONE", "SCREEN_SHARE")
        private Long timestamp;             // 이벤트 발생 시간
    }
}
