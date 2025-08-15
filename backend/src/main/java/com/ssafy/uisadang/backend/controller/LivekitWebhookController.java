package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.LivekitEventDto;
import com.ssafy.uisadang.backend.dto.WebhookPayloadDto;
import com.ssafy.uisadang.backend.service.WebhookLogService;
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

    // WebhookLogServiceImpl이 아닌 WebhookLogService 인터페이스 타입으로 의존성 주입
    // Spring이 알아서 @Service가 붙은 WebhookLogServiceImpl을 찾아 주입해줍니다.
    private final WebhookLogService webhookLogService;

    @PostMapping("/webhook")
    public ResponseEntity<String> handle(@RequestBody WebhookPayloadDto payload) {
        if (payload == null || payload.getWebhook() == null) {
            return ResponseEntity.badRequest().body("Invalid payload");
        }
        // 실제 이벤트 정보는 한 단계 안으로 들어가서 꺼내야 합니다.
        webhookLogService.processAndSaveWebhook(payload.getWebhook());
        return ResponseEntity.ok("ok");
    }

}
