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
import java.util.HashMap;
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

    // PollController.stream
    @GetMapping(value = "/stream/{meetingId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@PathVariable Long meetingId) {

        List<AgendaDto> agendas = agendaService.getAgendasByMeetingId(meetingId);

        // 변경: meetingId가 아닌 agendaId별 초기 스냅샷을 구성
        Map<Long, Map<Object, Object>> snapshots = new HashMap<>();
        for (AgendaDto a : agendas) {
            snapshots.put(a.getId(), pollService.getResult(a.getId()));
        }

        return sseHub.subscribe(meetingId, agendas, snapshots);
    }


    @Operation(summary = "투표 시작", description = """
            관리자가 투표 시작 시 투표 시작을 publish함
            """)
    @PostMapping("/start/{agendaId}")
    public ResponseEntity<?> start(@PathVariable Long agendaId) {

        pollService.startPoll(agendaId);
        pollService.loadPreVotesFromDb(agendaId);

        // 현재 집계 스냅샷을 읽어와서 이벤트에 포함
        Map<Object, Object> result = pollService.getResult(agendaId);

        StartEvent event = StartEvent.builder()
                .type("start")
                .agendaId(agendaId)
                .result(result)            // ← 추가: 시작 시점의 집계 포함
                .at(Instant.now().toEpochMilli())
                .build();
        publisher.publish(event, agendaId);

        return ResponseEntity.ok(Map.of("success", true, "result", result)); // 응답에도 포함(선택)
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

        try {
            pollService.submitVote(agendaId, meetingId, memberId, request.getVotes());
            Map<Object, Object> result = pollService.getResult(agendaId);

            System.out.println("뿌립니다~");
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
