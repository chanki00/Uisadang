package com.ssafy.uisadang.backend.ai.service;

import com.ssafy.uisadang.backend.ai.dto.WebhookPayloadDto; // WebhookPayloadDto 임포트

/**
 * LiveKit 웹훅을 처리하는 서비스의 역할을 정의하는 인터페이스
 */
public interface WebhookLogService {

    /**
     * 수신된 웹훅 페이로드를 처리하고 데이터베이스에 저장합니다.
     * @param payload 웹훅으로 수신된 DTO 객체 (WebhookPayloadDto 타입)
     */
    void processAndSaveWebhook(WebhookPayloadDto payload);
}
