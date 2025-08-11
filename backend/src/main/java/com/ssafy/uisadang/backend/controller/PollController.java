package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.VoteDto;
import com.ssafy.uisadang.backend.dto.VoteRequest;
import com.ssafy.uisadang.backend.service.PollService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/poll")
public class PollController {
    private final PollService pollService;
    private final SimpMessagingTemplate messagingTemplate; // STOMP 브로드캐스트

    @PostMapping("/start")
    public ResponseEntity<?> start(@RequestBody Map<String, Long> body) {
        System.out.println("start 호출");
        Long agendaId = body.get("agendaId");
        if (agendaId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "agendaId가 필요합니다."));
        }

        pollService.startPoll(agendaId);

        // 모든 클라이언트에게 투표 시작 알림
        messagingTemplate.convertAndSend("/vote/start", Map.of("agendaId", agendaId));

        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/vote")
    public ResponseEntity<?> vote(@RequestBody VoteRequest request) {
        System.out.println("vote 호출");
        Long agendaId = request.getAgendaId();
        Long memberId = request.getMemberId();

        if (pollService.hasVoted(agendaId, memberId)) {
            return ResponseEntity.status(409).body(Map.of("error", "이미 투표했습니다."));
        }

        try {
            pollService.submitVote(agendaId, memberId, request.getVotes());
            Map<Object, Object> result = pollService.getResult(agendaId);

            messagingTemplate.convertAndSend("/vote/update", Map.of(
                    "agendaId", agendaId,
                    "result", result
            ));

            return ResponseEntity.ok(Map.of("success", true, "result", result));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/end")
    public ResponseEntity<?> end(@RequestBody Map<String, Long> body) {
        System.out.println("end 호출");
        Long agendaId = body.get("agendaId");
        if (agendaId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "agendaId가 필요합니다."));
        }

        pollService.endPoll(agendaId);
        messagingTemplate.convertAndSend("/vote/end", Map.of("agendaId", agendaId));

        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/state/{agendaId}")
    public ResponseEntity<?> getState(@PathVariable Long agendaId) {
        System.out.println("state 호출");
        if (agendaId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "agendaId가 필요합니다."));
        }
        String status = pollService.getStatus(agendaId); // started | ended | null
        if (status == null) status = "idle";
        Map<Object, Object> result = pollService.getResult(agendaId); // 없으면 빈 맵

        System.out.println(status + " 입니다");

        return ResponseEntity.ok(Map.of(
                "agendaId", agendaId,
                "status", status,
                "result", result
        ));
    }

}
