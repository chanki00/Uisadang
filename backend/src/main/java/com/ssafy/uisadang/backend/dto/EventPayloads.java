// EventPayloads.java (SSE로 내보낼 표준 이벤트 DTO)
package com.ssafy.uisadang.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

public class EventPayloads {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StartEvent {
        private String type; // "start"
        private Long agendaId;
        private Map<Object, Object> result;
        private long at;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateEvent {
        private String type; // "update"
        private Long agendaId;
        private Map<Object, Object> result;
        private long at;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class EndEvent {
        private String type; // "end"
        private Long agendaId;
        private long at;
    }

    // 추가: QuorumUpdateEvent
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QuorumUpdateEvent {
        private String type; // "quorum"
        private String category; // "meeting" or "agenda"
        private Long id; // meetingId or agendaId
        private Long jujuNum;
        private Long totalVotingRight;
        private long at;
    }
}
