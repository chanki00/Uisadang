package com.ssafy.uisadang.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/livekit")
public class LivekitWebhookController {
    @PostMapping("/webhook")
    public ResponseEntity<String> handle(@RequestBody String payload) {
        // TODO: 필요시 시그니처/토큰 검증

        System.out.println("payload: " + payload); // payload 확인

        return ResponseEntity.ok("ok");
    }
}
