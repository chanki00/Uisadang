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
        listenerContainer.addMessageListener(this, new PatternTopic("vote"));
        listenerContainer.addMessageListener(this, new PatternTopic("vote:*"));
    }

    /**
     * 여러 안건을 한 번에 구독하는 subscribe
     */
    // SseHub.subscribe (시그니처 및 init payload 수정)
    public SseEmitter subscribe(
            Long meetingId,
            List<AgendaDto> agendas,
            Map<Long, Map<Object, Object>> snapshots
    ) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);
        String emitterId = UUID.randomUUID().toString();

        // 모든 agendaId에 등록
        for (AgendaDto agenda : agendas) {
            Long agendaId = agenda.getId();
            emittersByAgenda
                    .computeIfAbsent(agendaId, k -> new ConcurrentHashMap<>())
                    .put(emitterId, emitter);
        }

        Runnable cleanup = () -> {
            for (AgendaDto agenda : agendas) {
                Long agendaId = agenda.getId();
                remove(agendaId, emitterId);
            }
        };
        emitter.onCompletion(cleanup);
        emitter.onTimeout(cleanup);
        emitter.onError(e -> cleanup.run());

        try {
            // 연결 알림
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data("ok")
                    .id(emitterId)
                    .reconnectTime(3000));

            // 초기 스냅샷 전송(클라이언트가 즉시 렌더링 가능)
            emitter.send(SseEmitter.event()
                    .name("init")
                    .data(Map.of(
                            "meetingId", meetingId,
                            "agendas", agendas,
                            "results", snapshots == null ? Map.of() : snapshots
                    ), MediaType.APPLICATION_JSON));
        } catch (IOException e) {
            cleanup.run();
            emitter.completeWithError(e);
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
        if (channel.startsWith("vote:")) {
            Long agendaId = null;
            try {
                agendaId = Long.parseLong(channel.substring("vote:".length()));
            } catch (NumberFormatException ignored) { }
            if (agendaId != null) {
                broadcast(agendaId, payload);
            }
        } else if ("vote".equals(channel)) {
            // 전체 채널로 온 경우: 모든 agenda 구독자에게 팬아웃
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
                emitter.completeWithError(e);
            }
        }
    }
}
