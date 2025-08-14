// PollController.java (SSE 엔드포인트 + 기존 REST, WebSocket 제거)
package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.EventPayloads.EndEvent;
import com.ssafy.uisadang.backend.dto.EventPayloads.StartEvent;
import com.ssafy.uisadang.backend.dto.EventPayloads.UpdateEvent;
import com.ssafy.uisadang.backend.dto.VoteRequest;
import com.ssafy.uisadang.backend.event.RedisEventPublisher;
import com.ssafy.uisadang.backend.service.AgendaService;
import com.ssafy.uisadang.backend.service.PollService;
import com.ssafy.uisadang.backend.sse.SseHub;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Tag(name = "투표", description = "투표 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/poll")
public class PollController {
    private final PollService pollService;
    private final RedisEventPublisher publisher;
    private final SseHub sseHub;
    private final AgendaService agendaService;

    @GetMapping(value = "/stream/{meetingId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@PathVariable Long meetingId) {

        List<AgendaDto> agendas = agendaService.getAgendasByMeetingId(meetingId);

        return sseHub.subscribe(agendas);
    }

    @Operation(summary = "투표 시작", description = """
            관리자가 투표 시작 시 투표 시작을 publish함
            """)
    @PostMapping("/start/{agendaId}")
    public ResponseEntity<?> start(@PathVariable Long agendaId) {
//        Long agendaId = body.get("agendaId");
//        if (agendaId == null) {
//            return ResponseEntity.badRequest().body(Map.of("error", "agendaId가 필요합니다."));
//        }

        pollService.startPoll(agendaId);
        pollService.loadPreVotesFromDb(agendaId);

        StartEvent event = StartEvent.builder()
                .type("start")
                .agendaId(agendaId)
                .at(Instant.now().toEpochMilli())
                .build();
        publisher.publish(event, agendaId);

        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/pre-vote")
    public ResponseEntity<?> preVote(@RequestBody VoteRequest request) {
        Long agendaId = request.getAgendaId();
        Long meetingId = request.getMeetingId();
        Long memberId = request.getMemberId();
        if (agendaId == null || meetingId == null || memberId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "agendaId, meetingId, memberId 필수"));
        }

        if (pollService.hasVoted(agendaId, memberId)) {
            return ResponseEntity.status(409).body(Map.of("error", "이미 투표했습니다."));
        }

        pollService.submitPreVote(agendaId, meetingId, memberId, request.getVotes());

        return ResponseEntity.ok(Map.of("success", true));
    }

    /**
     * 현재 상태 조회 - 초기 진입 시 1회 호출
     */
    @GetMapping("/state/{agendaId}")
    public ResponseEntity<?> state(@PathVariable Long agendaId) {
        String status = pollService.getStatus(agendaId);
        Map<Object, Object> result = pollService.getResult(agendaId);
        return ResponseEntity.ok(Map.of(
                "agendaId", agendaId,
                "status", status == null ? "idle" : status,
                "result", result == null ? Map.of() : result
        ));
    }

    @PostMapping("/vote")
    public ResponseEntity<?> vote(@RequestBody VoteRequest request) {
        Long agendaId = request.getAgendaId();
        Long meetingId = request.getMeetingId();
        Long memberId = request.getMemberId();
//        Long meetingId = request.getMeetingId();
        if (agendaId == null || meetingId == null || memberId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "agendaId, meetingId, memberId 필수"));
        }

        if (pollService.hasVoted(agendaId, memberId)) {
            return ResponseEntity.status(409).body(Map.of("error", "이미 투표했습니다."));
        }

        System.out.println("투표 실행");

        try {
            pollService.submitVote(agendaId, meetingId, memberId, request.getVotes());
            Map<Object, Object> result = pollService.getResult(agendaId);

            UpdateEvent event = UpdateEvent.builder()
                    .type("update")
                    .agendaId(agendaId)
                    .result(result)
                    .at(Instant.now().toEpochMilli())
                    .build();
            publisher.publish(event, agendaId);

            return ResponseEntity.ok(Map.of("success", true, "result", result));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/end/{agendaId}")
    public ResponseEntity<?> end(@PathVariable Long agendaId, @RequestBody Map<String, Long> body) {
        /**
         * Todo: 종료할 때, 출석한 목록과 이해관계자 목록 가져와서 출석주식수에서 이해관계자의 의결권 수 빼야 함
         */

//        Long agendaId = body.get("agendaId");
//        if (agendaId == null) {
//            return ResponseEntity.badRequest().body(Map.of("error", "agendaId가 필요합니다."));
//        }

        Long quorum = body.get("quorum");
        Long attendStocks = body.get("attendStocks");

        pollService.endPoll(agendaId, quorum, attendStocks);

        EndEvent event = EndEvent.builder()
                .type("end")
                .agendaId(agendaId)
                .at(Instant.now().toEpochMilli())
                .build();
        publisher.publish(event, agendaId);

        return ResponseEntity.ok(Map.of("success", true));
    }
}
