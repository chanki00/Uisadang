package com.ssafy.uisadang.backend.ai.controller;

import com.ssafy.uisadang.backend.ai.dto.MeetingStatusRequestDto; // 요청 DTO 임포트
import com.ssafy.uisadang.backend.ai.dto.ParticipantCountDto;
import com.ssafy.uisadang.backend.ai.service.WebhookLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping; // PostMapping으로 변경
import org.springframework.web.bind.annotation.RequestBody; // RequestBody로 변경
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("v1/participant-status")
@RequiredArgsConstructor
public class ParticipantStatusController {

    private final WebhookLogService webhookLogService;

    /**
     * 특정 회의의 현재 참여자 현황(전체, 인증, 비인증)을 조회합니다.
     *
     * @param requestDto 요청 본문에서 전달된 회의 이름 DTO
     * @return 참여자 현황 DTO (JSON)
     */
    @PostMapping
    public ResponseEntity<ParticipantCountDto> getMeetingStatus(@RequestBody MeetingStatusRequestDto requestDto) {
        if (requestDto == null || requestDto.getRoomName() == null) {
            return ResponseEntity.badRequest().build();
        }

        String normalizedRoomName = requestDto.getRoomName().trim().replace(" ", "_");
        // --- 핵심 끝 ---

        // 표준화된 이름으로 서비스를 호출합니다.
        ParticipantCountDto participantCounts = webhookLogService.getParticipantCounts(normalizedRoomName);

        return ResponseEntity.ok(participantCounts);
    }
}
