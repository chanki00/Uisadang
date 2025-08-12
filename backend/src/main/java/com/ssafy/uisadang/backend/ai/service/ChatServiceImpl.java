package com.ssafy.uisadang.backend.ai.service;


import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatServiceImpl implements ChatService {

    private final WebClient webClient;
    private final String apiKey;

    public ChatServiceImpl(WebClient.Builder webClientBuilder,
                           @Value("${openai.api.url}") String apiUrl,
                           @Value("${openai.api.key}") String apiKey) {
        this.webClient = webClientBuilder.baseUrl(apiUrl).build();
        this.apiKey = apiKey;
    }

    @Override
    public String getChatResponse(String userMessage) {
        // --- curl 명령어에 맞게 요청 본문(Request Body)을 정확히 구성 ---
        Map<String, Object> requestBody = new HashMap<>();

        // 1. 'messages' 배열 생성 (시스템 메시지 + 사용자 메시지)
        List<Map<String, String>> messages = List.of(
                Map.of("role", "system", "content", "Answer in Korean"),
                Map.of("role", "user", "content", userMessage)
        );

        // 2. 요청 파라미터 설정
        requestBody.put("model", "gpt-4.1-mini");
        requestBody.put("messages", messages);
        requestBody.put("max_tokens", 4096);
        requestBody.put("temperature", 0.3);

        try {
            // WebClient를 사용하여 API 호출
            JsonNode response = webClient.post()
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + this.apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody) // 새로 구성된 요청 본문 전달
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();

            // --- 표준 chat/completions 응답 형식에 맞춰 결과 추출 ---
            // 응답 구조: choices -> [0] -> message -> content
            if (response != null && response.has("choices") && response.get("choices").isArray() && !response.get("choices").isEmpty()) {
                JsonNode firstChoice = response.get("choices").get(0);
                if (firstChoice.has("message") && firstChoice.get("message").has("content")) {
                    return firstChoice.get("message").get("content").asText();
                }
            }

            // 디버깅을 위해 실제 응답을 출력
            if (response != null) {
                System.out.println("AI 서버로부터 예상치 못한 형식의 응답을 받았습니다: " + response.toPrettyString());
            }

        } catch (Exception e) {
            e.printStackTrace();
            return "챗봇 응답을 처리하는 중 오류가 발생했습니다.";
        }

        return "유효한 응답을 받지 못했습니다.";
    }
}


