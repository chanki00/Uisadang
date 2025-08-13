// SseHub.java (SSE 구독자 관리 및 Redis 메시지 브로드캐스트)
package com.ssafy.uisadang.backend.sse;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class SseHub implements MessageListener {

    private final RedisMessageListenerContainer listenerContainer;
    private final StringRedisTemplate redis;

    // agendaId별 등록된 SSE emitters
    private final Map<Long, Map<String, SseEmitter>> emittersByAgenda = new ConcurrentHashMap<>();

    private static final long SSE_TIMEOUT_MS = Duration.ofHours(6).toMillis();

    @PostConstruct
    public void init() {
        // votes:* (안건별 채널)과 votes (전체 채널) 모두 구독
        listenerContainer.addMessageListener(this, new PatternTopic("votes"));
        listenerContainer.addMessageListener(this, new PatternTopic("votes:*"));
    }

    public SseEmitter subscribe(Long agendaId) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);

        String id = java.util.UUID.randomUUID().toString();
        emittersByAgenda
                .computeIfAbsent(agendaId, k -> new ConcurrentHashMap<>())
                .put(id, emitter);

        emitter.onCompletion(() -> remove(agendaId, id));
        emitter.onTimeout(() -> remove(agendaId, id));
        emitter.onError((ex) -> remove(agendaId, id));

        // 연결 직후 더미 이벤트(heartbeat 겸) 전송
        try {
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data("ok")
                    .id(id)
                    .reconnectTime(3000));
        } catch (IOException e) {
            remove(agendaId, id);
        }
        return emitter;
    }

    private void remove(Long agendaId, String id) {
        Map<String, SseEmitter> map = emittersByAgenda.get(agendaId);
        if (map != null) {
            map.remove(id);
            if (map.isEmpty()) {
                emittersByAgenda.remove(agendaId);
            }
        }
    }

    @Override
    public void onMessage(Message message, byte[] pattern) {
        String channel = new String(message.getChannel());
        String payload = new String(message.getBody());

        // votes 또는 votes:{agendaId}
        Long agendaId = null;
        if (channel.startsWith("votes:")) {
            try {
                agendaId = Long.parseLong(channel.substring("votes:".length()));
            } catch (NumberFormatException ignored) {}
        }

        if (agendaId != null) {
            broadcast(agendaId, payload);
        } else {
            // 전체 채널로 온 경우 모든 agenda 구독자에게 방송
            emittersByAgenda.keySet().forEach(id -> broadcast(id, payload));
        }
    }

    private void broadcast(Long agendaId, String payload) {
        Map<String, SseEmitter> map = emittersByAgenda.get(agendaId);
        if (map == null || map.isEmpty()) return;

        for (Map.Entry<String, SseEmitter> entry : map.entrySet()) {
            String id = entry.getKey();
            SseEmitter emitter = entry.getValue();
            try {
                emitter.send(SseEmitter.event()
                        .name("message")
                        .data(payload, MediaType.APPLICATION_JSON));
            } catch (IOException e) {
                remove(agendaId, id);
            }
        }
    }
}
