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

        if (conversationHistory.isEmpty()) {
            String systemMessage = """
                당신은 주주총회 실무 전문 AI입니다.
                '주주제안서', '사전질의서', '위임장', '공증위임장', '불통일투표'를 포함한 주주총회 관련 법률 용어와 절차에 대해 설명합니다.

                아래 규칙을 반드시 준수하세요:
                1. 답변은 30자 이내의 핵심만 간결하게 한 문장으로 하세요.
                2. 답변에 따옴표나 불필요한 특수문자를 사용하지 마세요.
                3. 위에 명시된 전문 분야가 아니면, 반드시 '모르겠습니다'라고만 답변하세요.
            """;
            conversationHistory.add(new ChatMessageDto("system", systemMessage));
        }

        conversationHistory.add(new ChatMessageDto("user", userMessage));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4.1-mini");
        requestBody.put("messages", conversationHistory);
        requestBody.put("max_tokens", 150);
        requestBody.put("temperature", 0.3);

        try {
            JsonNode response = webClient.post()
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + this.apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve().bodyToMono(JsonNode.class).block();

            if (response != null && response.has("choices") && !response.get("choices").isEmpty()) {
                String aiAnswer = response.get("choices").get(0).get("message").get("content").asText();

                // [수정 3] AI 응답 후처리: 불필요한 특수문자 제거
                aiAnswer = aiAnswer.replaceAll("[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9\\s.,?!]", "").trim();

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
