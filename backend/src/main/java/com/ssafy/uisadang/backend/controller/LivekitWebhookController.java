package com.ssafy.uisadang.backend.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/livekit")
public class LivekitWebhookController {

    private static final Logger logger = LoggerFactory.getLogger(LivekitWebhookController.class);


    @PostMapping("/webhook")
    public ResponseEntity<String> handle(@RequestBody String payload) {
        // TODO: 필요시 시그니처/토큰 검증
        
        logger.info("웹훅 페이로드 수신됨: {}", payload); 
        // logger.info("웹훅 페이로드가 성공적으로 수신되었습니다.");
        // logger.debug("수신된 페이로드: {}", payload);

        return ResponseEntity.ok("ok");
    }
}
