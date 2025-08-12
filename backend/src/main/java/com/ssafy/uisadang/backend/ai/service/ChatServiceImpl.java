package com.ssafy.uisadang.backend.ai.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.ai.dto.ChatMessageDto;
import com.ssafy.uisadang.backend.ai.service.ChatService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.ListOperations;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class ChatServiceImpl implements ChatService {

    private final WebClient webClient;
    private final String apiKey;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    public ChatServiceImpl(WebClient.Builder webClientBuilder,
                           @Value("${openai.api.url}") String apiUrl,
                           @Value("${openai.api.key}") String apiKey,
                           RedisTemplate<String, Object> redisTemplate) {
        this.webClient = webClientBuilder.baseUrl(apiUrl).build();
        this.apiKey = apiKey;
        this.redisTemplate = redisTemplate;
        this.objectMapper = new ObjectMapper();
    }

    @Override
    // 1. 인터페이스와 동일하게 메소드 시그니처 수정
    public String getChatResponse(Long userId, String userMessage) {

        // 2. 파라미터로 받은 userId를 사용하여 Redis 키 생성 (임시 코드 삭제)
        String conversationKey = "chat:history:" + userId;

        ListOperations<String, Object> listOps = redisTemplate.opsForList();

        // Redis에서 대화 기록 불러오기
        List<Object> rawHistory = listOps.range(conversationKey, 0, -1);
        List<ChatMessageDto> conversationHistory = objectMapper.convertValue(rawHistory, new TypeReference<>() {});

        // 대화 시작 시, 시스템 메시지 추가
        if (conversationHistory.isEmpty()) {
            conversationHistory.add(new ChatMessageDto("system", "Answer in Korean"));
        }

        // 사용자의 새 메시지 기록에 추가
        conversationHistory.add(new ChatMessageDto("user", userMessage));

        // AI API 요청 본문 생성
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4.1-mini");
        requestBody.put("messages", conversationHistory);
        requestBody.put("max_tokens", 4096);
        requestBody.put("temperature", 0.3);

        try {
            JsonNode response = webClient.post()
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + this.apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve().bodyToMono(JsonNode.class).block();

            if (response != null && response.has("choices") && !response.get("choices").isEmpty()) {
                String aiAnswer = response.get("choices").get(0).get("message").get("content").asText();

                // AI 답변을 대화 기록에 추가하고 Redis에 저장
                conversationHistory.add(new ChatMessageDto("assistant", aiAnswer));

                // 기존 기록을 지우고 새로 저장
                redisTemplate.delete(conversationKey);
                listOps.rightPushAll(conversationKey, new ArrayList<Object>(conversationHistory));

                // 대화 기록에 만료 시간 설정
                redisTemplate.expire(conversationKey, 30, TimeUnit.MINUTES);

                return aiAnswer;
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "챗봇 응답 처리 중 오류가 발생했습니다.";
        }
        return "유효한 응답을 받지 못했습니다.";
    }
}
