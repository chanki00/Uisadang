package com.ssafy.uisadang.backend.ai;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.Map;

@Service // Spring이 이 클래스를 서비스 Bean으로 관리하도록 지정
public class ChatServiceImpl implements ChatService {

    private final WebClient webClient;
    private final String apiKey;

    // 생성자를 통해 WebClient와 API 키를 주입받습니다.
    public ChatServiceImpl(WebClient.Builder webClientBuilder,
                           @Value("${openai.api.url}") String apiUrl,
                           @Value("${openai.api.key}") String apiKey) {
        this.webClient = webClientBuilder.baseUrl(apiUrl).build();
        this.apiKey = apiKey;
    }

    @Override
    public String getChatResponse(String userMessage) {
        // API가 요구하는 요청 본문(Request Body) 생성
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4.1"); // curl 예시에 명시된 모델
        requestBody.put("input", userMessage);   // curl 예시에 명시된 입력 필드

        try {
            // WebClient를 사용하여 API 호출
            JsonNode response = webClient.post()
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + this.apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve() // 응답 수신
                    .bodyToMono(JsonNode.class) // 응답 본문을 JsonNode 객체로 변환
                    .block(); // 비동기 처리를 동기적으로 대기

            // API 응답에서 결과 텍스트 추출
            // API 응답 명세에 따라 'output' 필드명을 확인해야 할 수 있습니다.
            if (response != null && response.has("output")) {
                return response.get("output").asText();
            }

        } catch (Exception e) {
            // 실제 운영 환경에서는 로깅 프레임워크(SLF4J 등)를 사용하는 것이 좋습니다.
            e.printStackTrace();
            return "챗봇 응답을 처리하는 중 오류가 발생했습니다.";
        }

        return "유효한 응답을 받지 못했습니다.";
    }
}
