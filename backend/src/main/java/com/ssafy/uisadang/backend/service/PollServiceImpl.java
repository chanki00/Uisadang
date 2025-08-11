package com.ssafy.uisadang.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class PollServiceImpl implements PollService {
    private final StringRedisTemplate redis;

//    @Override
    public String pollKey(Long agendaId) { // 집계 hash
        return "poll:" + agendaId;
    }

//    @Override
    public String votersKey(Long agendaId) { // 투표자 set
        return "poll:" + agendaId + ":voters";
    }

    public String statusKey(Long agendaId) {
        return "poll:" + agendaId + ":status";
    }

    @Override
    public void startPoll(Long agendaId) {
        String key = pollKey(agendaId);
        redis.opsForHash().put(key, "찬성", "0");
        redis.opsForHash().put(key, "반대", "0");
        redis.opsForHash().put(key, "기권", "0");
        redis.delete(votersKey(agendaId));

        redis.opsForValue().set(statusKey(agendaId), "started");
    }

    @Override
    public boolean hasVoted(Long agendaId, Long userId) {
        if (redis.opsForSet().isMember(votersKey(agendaId), userId.toString())) {
//            return true; // 이미 투표함
            return false; // 일단 계속 false
        }

        return false; // 아직 안 함
    }

    @Override
    public void submitVote(Long agendaId, Long userId, Map<String, Long> votes) {
        Long added = redis.opsForSet().add(votersKey(agendaId), userId.toString());

        if (added == null || added == 0) {
            throw new IllegalStateException("이미 투표했습니다.");
        }

        String key = pollKey(agendaId);
        for (String k : new String[] {"찬성", "반대", "기권"}) {
            Long v = votes.getOrDefault(k, 0L);
            if (v != null && v > 0) {
                redis.opsForHash().increment(key, k, v);
            }
        }
    }

    @Override
    public Map<Object, Object> getResult(Long agendaId) {
        return redis.opsForHash().entries(pollKey(agendaId));
    }

    @Override
    public void endPoll(Long agendaId) {
        redis.opsForValue().set(statusKey(agendaId), "ended");
    }

    @Override
    public String getStatus(Long agendaId) {
        return redis.opsForValue().get(statusKey(agendaId));
    }
}
