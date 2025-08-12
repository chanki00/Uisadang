package com.ssafy.uisadang.backend.ai.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.ai.dto.ChatMessageDto;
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
    public String getChatResponse(Long userId, String userMessage) {

        String conversationKey = "chat:history:" + userId;
        ListOperations<String, Object> listOps = redisTemplate.opsForList();

        List<Object> rawHistory = listOps.range(conversationKey, 0, -1);
        List<ChatMessageDto> conversationHistory = objectMapper.convertValue(rawHistory, new TypeReference<>() {});

        // 대화 시작 시, 챗봇의 역할을 정의하는 시스템 메시지 추가
        if (conversationHistory.isEmpty()) {
            String systemMessage = """
            당신은 사용자가 상법을 쉽게 이해하도록 돕는 친절한 법률 챗봇입니다.
            주주총회나 관련 법률 용어에 대해 60자 이내로 짧고 명료하게 답변해 주세요.
            만약 관련 없는 질문을 받으면 '모르겠습니다'라고 정중히 거절하세요
            """;
            conversationHistory.add(new ChatMessageDto("system", systemMessage));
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

                redisTemplate.delete(conversationKey);
                listOps.rightPushAll(conversationKey, new ArrayList<Object>(conversationHistory));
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
