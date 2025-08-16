package com.ssafy.uisadang.backend.ai.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.ai.dto.WebhookPayloadDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/livekit")
@RequiredArgsConstructor
public class LivekitWebhookController {

    // private final WebhookLogService webhookLogService;
    private final ObjectMapper objectMapper; // Jackson ObjectMapper 주입

    @PostMapping("/webhook")
    public ResponseEntity<String> handle(@RequestBody String payload) {

        System.out.println("Received payload (raw JSON): " + payload);

        try {
            WebhookPayloadDto dto = objectMapper.readValue(payload, WebhookPayloadDto.class);
            // 파싱된 DTO 출력 (디버깅용)
            System.out.println("Parsed event: " + dto.getEvent());
            System.out.println("Parsed room name: " + (dto.getRoom() != null ? dto.getRoom().getName() : "null"));

            // TODO: 웹훅 처리 서비스 호출 (구현 후 주석 해제)
            // webhookLogService.processAndSaveWebhook(dto);

        } catch (Exception e) {
            System.err.println("Failed to parse webhook payload:");
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Invalid JSON payload");
        }

        return ResponseEntity.ok("ok");
    }
}
