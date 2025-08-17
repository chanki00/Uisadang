package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AgendaQuorumRequest;
import com.ssafy.uisadang.backend.dto.EventPayloads;
import com.ssafy.uisadang.backend.dto.MeetingQuorumRequest;
import com.ssafy.uisadang.backend.service.QuorumService;
import com.ssafy.uisadang.backend.sse.QuorumSseHub;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;

@RestController
@RequestMapping("/v1/quorum")
@RequiredArgsConstructor
public class QuorumController {

    private final QuorumService quorumService;
    private final QuorumSseHub quorumSseHub;

    @PostMapping("/init/meeting/{meetingId}")
    public ResponseEntity<?> initMeeting(@PathVariable Long meetingId) {
        System.out.println("initMeeting " + meetingId);
        quorumService.initMeetingQuorumFromDb(meetingId);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/init/agenda/{agendaId}")
    public ResponseEntity<?> initAgenda(@PathVariable Long agendaId) {
        System.out.println("initAgenda " + agendaId);
        quorumService.initAgendaQuorumFromDb(agendaId);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/increase/meeting")
    public ResponseEntity<?> increaseMeetingQuorum(@RequestBody MeetingQuorumRequest request) {
        quorumService.increaseMeetingQuorum(
                request.getMeetingId(), request.getJujuNum(), request.getQuorum()
        );
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/increase/agenda")
    public ResponseEntity<?> increaseAgendaQuorum(@RequestBody AgendaQuorumRequest request) {
        quorumService.increaseAgendaQuorum(
                request.getAgendaId(), request.getJujuNum(), request.getQuorum()
        );
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/state/meeting/{meetingId}")
    public ResponseEntity<?> getMeetingQuorumState(@PathVariable Long meetingId) {
        Map<String, Object> snapshot = quorumService.getMeetingQuorumSnapshot(meetingId);
        // 예시: { quorum: 100000, current: 25000, ratio: 25 }
        return ResponseEntity.ok(Map.of(
                "meetingId", meetingId,
                "result", snapshot == null ? Map.of() : snapshot
        ));
    }

    // 초기 상태 조회: 안건 단위
    @GetMapping("/state/agenda/{agendaId}")
    public ResponseEntity<?> getAgendaQuorumState(@PathVariable Long agendaId) {
        Map<String, Object> snapshot = quorumService.getAgendaQuorumSnapshot(agendaId);
        return ResponseEntity.ok(Map.of(
                "agendaId", agendaId,
                "result", snapshot == null ? Map.of() : snapshot
        ));
    }

    // SSE 구독: 회의 정족수 - init에 현재 스냅샷 포함
    @GetMapping(value = "/stream/meeting/{meetingId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeMeetingQuorum(@PathVariable Long meetingId) {
        Map<String, Object> snapshot = quorumService.getMeetingQuorumSnapshot(meetingId);
        return quorumSseHub.subscribeMeetingQuorum(meetingId, snapshot);
    }

    // SSE 구독: 안건 정족수 - init에 현재 스냅샷 포함
    @GetMapping(value = "/stream/agenda/{agendaId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeAgendaQuorum(@PathVariable Long agendaId) {
        Map<String, Object> snapshot = quorumService.getAgendaQuorumSnapshot(agendaId);
        return quorumSseHub.subscribeAgendaQuorum(agendaId, snapshot);
    }
}
