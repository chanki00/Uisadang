package com.ssafy.uisadang.backend.ai;


import com.ssafy.uisadang.backend.ai.dto.ChatMessageDto;
import com.ssafy.uisadang.backend.ai.service.ChatService;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional // DB 관련 작업이 있다면 롤백을 위해 사용 (여기선 큰 의미 없음)
public class ChatTest {

    // 1. 실제 Bean들을 주입받습니다.
    @Autowired
    private ChatService chatService;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    // 2. 외부 API 호출을 대체할 MockWebServer
    public static MockWebServer mockWebServer;

    // 3. 테스트 시작 전 MockWebServer를 실행합니다.
    @BeforeAll
    static void setUp() throws IOException {
        mockWebServer = new MockWebServer();
        mockWebServer.start();
    }

    @AfterAll
    static void tearDown() throws IOException {
        mockWebServer.shutdown();
    }

    // 4. 테스트 실행 전에 'openai.api.url' 프로퍼티를 MockWebServer 주소로 동적으로 변경합니다.
    @DynamicPropertySource
    static void registerDynamicProperties(DynamicPropertyRegistry registry) {
        registry.add("openai.api.url", () -> mockWebServer.url("/").toString());
    }

    // 5. 각 테스트 시작 전에 Redis 데이터를 정리합니다.
    @BeforeEach
    void cleanRedis() {
        // 테스트에 사용할 키를 미리 삭제하여 깨끗한 상태에서 시작
        redisTemplate.delete("chat:history:123");
    }

    @Test
    @DisplayName("성공: 챗봇 서비스 통합 테스트")
    void getChatResponseIntegrationTest() throws InterruptedException {
        // Given: 테스트 데이터 설정
        Long userId = 123L;
        String userMessage = "의사당 프로젝트에 대해 알려줘.";
        String expectedAnswer = "의사당 프로젝트는 주주총회 관리 시스템입니다.";
        String conversationKey = "chat:history:" + userId;

        // MockWebServer가 반환할 가짜 AI 응답을 준비합니다.
        String mockApiResponse = String.format("""
                {
                    "choices": [{
                        "message": { "role": "assistant", "content": "%s" }
                    }]
                }
                """, expectedAnswer);
        mockWebServer.enqueue(new MockResponse()
                .setBody(mockApiResponse)
                .addHeader("Content-Type", "application/json"));

        // When: ChatService를 호출합니다.
        String actualAnswer = chatService.getChatResponse(userId, userMessage);

        // Then: 결과를 검증합니다.
        // 1. 서비스가 반환한 답변이 예상과 일치하는지 확인
        assertThat(actualAnswer).isEqualTo(expectedAnswer);

        // 2. 실제 Redis에 대화 기록이 올바르게 저장되었는지 확인
        List<Object> savedHistory = redisTemplate.opsForList().range(conversationKey, 0, -1);
        assertThat(savedHistory).isNotNull();
        assertThat(savedHistory).hasSize(3); // system, user, assistant

        // 저장된 마지막 메시지(AI 답변)가 올바른지 확인
        ChatMessageDto lastMessage = (ChatMessageDto) savedHistory.get(2);
        assertThat(lastMessage.getRole()).isEqualTo("assistant");
        assertThat(lastMessage.getContent()).isEqualTo(expectedAnswer);

        // 3. Redis에 설정된 만료 시간(TTL)이 0보다 큰지 확인 (설정되었는지 여부만 확인)
        Long ttl = redisTemplate.getExpire(conversationKey);
        assertThat(ttl).isNotNull().isGreaterThan(0);

        // 4. MockWebServer로 실제 요청이 1번 보내졌는지 확인
        assertThat(mockWebServer.getRequestCount()).isEqualTo(1);
        // 요청 본문 등 더 자세한 검증도 가능
        String requestBody = mockWebServer.takeRequest().getBody().readUtf8();
        assertThat(requestBody).contains(userMessage);
    }
}
