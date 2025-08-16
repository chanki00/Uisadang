package com.ssafy.uisadang.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class QuorumServiceImpl implements QuorumService {

    private final RedisTemplate<String, Long> redisTemplate;

    private static final String MEETING_QUORUM_KEY_PREFIX = "meeting:quorum:";
    private static final String AGENDA_QUORUM_KEY_PREFIX = "agenda:quorum:";

    @Override
    public void increaseMeetingQuorum(Long meetingId, String jujuNum, Long quorum) {
        String redisKey = MEETING_QUORUM_KEY_PREFIX + meetingId + ":" + jujuNum;
        redisTemplate.opsForValue().increment(redisKey, quorum);
    }

    @Override
    public void increaseAgendaQuorum(Long agendaId, String jujuNum, Long quorum) {
        String redisKey = AGENDA_QUORUM_KEY_PREFIX + agendaId + ":" + jujuNum;
        redisTemplate.opsForValue().increment(redisKey, quorum);
    }
}
