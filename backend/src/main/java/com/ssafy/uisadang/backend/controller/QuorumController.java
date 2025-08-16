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

    @GetMapping(value = "/stream/meeting/{meetingId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeMeetingQuorum(@PathVariable Long meetingId) {
        return quorumSseHub.subscribeMeetingQuorum(meetingId);
    }

    @GetMapping(value = "/stream/agenda/{agendaId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeAgendaQuorum(@PathVariable Long agendaId) {
        return quorumSseHub.subscribeAgendaQuorum(agendaId);
    }
}
