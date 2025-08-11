package com.ssafy.uisadang.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // /vote로 시작하는 destination을 브로커가 처리 (예: /vote/start, /vote/update, /vote/end)
        config.enableSimpleBroker("/vote");
        // 클라이언트가 서버로 보낼 때 사용하는 prefix (현재는 서버 -> 클라 단방향만)
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // 클라이언트가 연결할 WS 엔드포인트. SockJs 폴백 허용, CORS 허용 패턴 지정
        registry.addEndpoint("/ws").setAllowedOriginPatterns("*").withSockJS();
    }
}
