// RedisEventPublisher.java (Redis Pub/Sub 발행기)
package com.ssafy.uisadang.backend.event;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RedisEventPublisher {
    private final StringRedisTemplate redis;
    private final ObjectMapper om = new ObjectMapper();

    private String channelAll() {
        return "votes";
    }

    private String channelAgenda(Long agendaId) {
        return "votes:" + agendaId;
    }

    public void publish(Object event, Long agendaId) {
        try {
            String json = om.writeValueAsString(event);
            // 전체 채널과 안건별 채널 모두 발행 (필요에 따라 한 가지만 사용)
            redis.convertAndSend(channelAll(), json);
            if (agendaId != null) {
                redis.convertAndSend(channelAgenda(agendaId), json);
            }
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }
    }
}
