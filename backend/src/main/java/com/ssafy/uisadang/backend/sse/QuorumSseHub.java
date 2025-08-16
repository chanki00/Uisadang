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
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class QuorumSseHub implements MessageListener {

    private final RedisMessageListenerContainer listenerContainer;
    private final StringRedisTemplate redis;

    private final Map<Long, Map<String, SseEmitter>> emittersByMeeting = new ConcurrentHashMap<>();
    private final Map<Long, Map<String, SseEmitter>> emittersByAgenda = new ConcurrentHashMap<>();

    private static final long SSE_TIMEOUT_MS = Duration.ofHours(6).toMillis();

    @PostConstruct
    public void init() {
        listenerContainer.addMessageListener(this, new PatternTopic("quorum:meeting:*"));
        listenerContainer.addMessageListener(this, new PatternTopic("quorum:agenda:*"));
    }

    public SseEmitter subscribeMeetingQuorum(Long meetingId) {
        return subscribe(meetingId, emittersByMeeting);
    }

    public SseEmitter subscribeAgendaQuorum(Long agendaId) {
        return subscribe(agendaId, emittersByAgenda);
    }

    private SseEmitter subscribe(Long id, Map<Long, Map<String, SseEmitter>> emitterMap) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);
        String emitterId = UUID.randomUUID().toString();

        emitterMap.computeIfAbsent(id, k -> new ConcurrentHashMap<>()).put(emitterId, emitter);

        Runnable cleanup = () -> {
            Map<String, SseEmitter> map = emitterMap.get(id);
            if (map != null) {
                map.remove(emitterId);
                if (map.isEmpty()) {
                    emitterMap.remove(id);
                }
            }
        };
        emitter.onCompletion(cleanup);
        emitter.onTimeout(cleanup);
        emitter.onError(e -> cleanup.run());

        try {
            emitter.send(SseEmitter.event()
                    .name("connected")
                    .data("ok")
                    .id(emitterId)
                    .reconnectTime(3000));
        } catch (IOException e) {
            cleanup.run();
            emitter.completeWithError(e);
        }

        return emitter;
    }

    public void publishEvent(String channel, Object event) {
        // Redis 이벤트를 쏘거나 또는 바로 broadcast
        redis.convertAndSend(channel, event.toString());
    }

    @Override
    public void onMessage(Message message, byte[] pattern) {
        String channel = new String(message.getChannel());
        String payload = new String(message.getBody());

        if (channel.startsWith("quorum:meeting:")) {
            Long meetingId = parseId(channel, "quorum:meeting:");
            if (meetingId != null) {
                broadcast(meetingId, payload, emittersByMeeting);
            }
        } else if (channel.startsWith("quorum:agenda:")) {
            Long agendaId = parseId(channel, "quorum:agenda:");
            if (agendaId != null) {
                broadcast(agendaId, payload, emittersByAgenda);
            }
        }
    }

    private Long parseId(String channel, String prefix) {
        try {
            return Long.parseLong(channel.substring(prefix.length()));
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private void broadcast(Long id, String payload, Map<Long, Map<String, SseEmitter>> emitterMap) {
        Map<String, SseEmitter> map = emitterMap.get(id);
        if (map == null || map.isEmpty()) return;

        for (Map.Entry<String, SseEmitter> entry : map.entrySet()) {
            try {
                entry.getValue().send(SseEmitter.event()
                        .name("quorum-update")
                        .data(payload, MediaType.APPLICATION_JSON));
            } catch (IOException e) {
                map.remove(entry.getKey());
                entry.getValue().completeWithError(e);
            }
        }
    }
}
