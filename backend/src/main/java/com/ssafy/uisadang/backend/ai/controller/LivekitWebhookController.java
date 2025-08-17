package com.ssafy.uisadang.backend.ai.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.ai.dto.WebhookPayloadDto;
import com.ssafy.uisadang.backend.ai.service.WebhookLogService; // WebhookLogService 임포트
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/livekit")
@RequiredArgsConstructor
public class LivekitWebhookController {

    private static final Logger logger = LoggerFactory.getLogger(LivekitWebhookController.class);

    // WebhookLogService 주입 (주석 해제)
    private final WebhookLogService webhookLogService;
    private final ObjectMapper objectMapper;

    @PostMapping("/webhook")
    public ResponseEntity<String> handle(@RequestBody String payload) {

        logger.debug("Received raw webhook payload: {}", payload);

        try {
            WebhookPayloadDto dto = objectMapper.readValue(payload, WebhookPayloadDto.class);

            // logger.info(
            //         "Successfully parsed webhook: event='{}', roomName='{}', participantIdentity='{}'",
            //         dto.getEvent(),
            //         (dto.getRoom() != null ? dto.getRoom().getName() : "N/A"),
            //         (dto.getParticipant() != null ? dto.getParticipant().getIdentity() : "N/A")
            // );

            // 웹훅 처리 서비스 호출
            // processAndSaveWebhook 메서드는 WebhookPayloadDto 타입을 받습니다.
            webhookLogService.processAndSaveWebhook(dto);

        } catch (Exception e) {
            // logger.error("Failed to parse webhook payload. Error: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Invalid JSON payload");
        }

        return ResponseEntity.ok("ok");
    }
}
