package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.LivekitEventDto;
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

    private static final Logger logger = LoggerFactory.getLogger(LivekitWebhookController.class);

    // WebhookLogServiceImpl이 아닌 WebhookLogService 인터페이스 타입으로 의존성 주입
    // Spring이 알아서 @Service가 붙은 WebhookLogServiceImpl을 찾아 주입해줍니다.
    private final WebhookLogService webhookLogService;

    @PostMapping("/webhook")
    public ResponseEntity<String> handle(@RequestBody LivekitEventDto payload) {
        webhookLogService.processAndSaveWebhook(payload);
        return ResponseEntity.ok("ok");
    }
}
