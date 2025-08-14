// SseHub.java (SSE 구독자 관리 및 Redis 메시지 브로드캐스트)
package com.ssafy.uisadang.backend.sse;

import com.ssafy.uisadang.backend.dto.AgendaDto;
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
import java.util.List;
import java.util.Map;
import java.util.UUID;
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

    /**
     * 여러 안건을 한 번에 구독하는 subscribe
     */
    public SseEmitter subscribe(List<AgendaDto> agendas) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);
        String id = UUID.randomUUID().toString();

        // 리스트에 있는 모든 agendaId에 emitter 등록
        for (AgendaDto agenda : agendas) {
            Long agendaId = agenda.getId();
            emittersByAgenda
                    .computeIfAbsent(agendaId, k -> new ConcurrentHashMap<>())
                    .put(id, emitter);
        }

        // 연결 종료/타임아웃/에러 시 모든 agendaId에서 emitter 제거
        Runnable removeAll = () -> {
            for (AgendaDto agenda : agendas) {
                Long agendaId = agenda.getId();
                remove(agendaId, id);
            }
        };
        emitter.onCompletion(removeAll);
        emitter.onTimeout(removeAll);
        emitter.onError(ex -> removeAll.run());

        // 연결 직후 더미 이벤트(heartbeat 겸) 전송
        try {
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data("ok")
                    .id(id)
                    .reconnectTime(3000));
        } catch (IOException e) {
            removeAll.run();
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
            } catch (NumberFormatException ignored) {
            }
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
