package com.ssafy.uisadang.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class QuorumServiceImpl implements QuorumService {

    private final VoteRepository voteRepository;
    private final RedisTemplate<String, Long> redisTemplate; // 기존 보유
    private final StringRedisTemplate stringRedis; // 증분/발행은 이쪽으로 일관
    private final ObjectMapper om = new ObjectMapper();

    private static final String MEETING_QUORUM_KEY_PREFIX = "meeting:quorum:";
    private static final String AGENDA_QUORUM_KEY_PREFIX  = "agenda:quorum:";

    private static String sumKeyMeeting(Long meetingId) {
        return MEETING_QUORUM_KEY_PREFIX + meetingId + ":_sum";
    }
    private static String sumKeyAgenda(Long agendaId) {
        return AGENDA_QUORUM_KEY_PREFIX + agendaId + ":_sum";
    }

    private static String memberKeyMeeting(Long meetingId, String jujuNum) {
        return MEETING_QUORUM_KEY_PREFIX + meetingId + ":" + jujuNum;
    }
    private static String memberKeyAgenda(Long agendaId, String jujuNum) {
        return AGENDA_QUORUM_KEY_PREFIX + agendaId + ":" + jujuNum;
    }

    private static String chMeeting(Long meetingId) { return "quorum:meeting:" + meetingId; }
    private static String chAgenda(Long agendaId) { return "quorum:agenda:" + agendaId; }

    @Override
    public void initMeetingQuorumFromDb(Long meetingId) {
        String totalKey = sumKeyMeeting(meetingId);

        Long total = voteRepository.sumParticipationByMeetingId(meetingId);
        if (total == null) total = 0L;

        stringRedis.opsForValue().set(totalKey, String.valueOf(total));

        // 초기화 직후 update 이벤트 발행 (current만 포함)
        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of(
                        "meetingId", meetingId,
                        "result", Map.of(
                                "current", total
                        )
                )
        );
        try {
            stringRedis.convertAndSend(chMeeting(meetingId), om.writeValueAsString(evt));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    // 2) DB → Redis 초기화 (안건 단위, 전체 합계만)
    @Override
    public void initAgendaQuorumFromDb(Long agendaId) {
        String totalKey = sumKeyAgenda(agendaId);

        Long total = voteRepository.sumParticipationByAgendaId(agendaId);
        if (total == null) total = 0L;

        stringRedis.opsForValue().set(totalKey, String.valueOf(total));

        // 초기화 직후 update 이벤트 발행 (current만 포함)
        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of(
                        "agendaId", agendaId,
                        "result", Map.of(
                                "current", total
                        )
                )
        );
        try {
            stringRedis.convertAndSend(chAgenda(agendaId), om.writeValueAsString(evt));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Override
    public void increaseMeetingQuorum(Long meetingId, String jujuNum, Long quorum) {
        String memberKey = memberKeyMeeting(meetingId, jujuNum);
        String totalKey  = sumKeyMeeting(meetingId);

        stringRedis.opsForValue().increment(memberKey, quorum);
        Long cur = stringRedis.opsForValue().increment(totalKey, quorum);

        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("meetingId", meetingId, "result", Map.of("current", cur == null ? 0L : cur))
        );
        try {
            stringRedis.convertAndSend(chMeeting(meetingId), om.writeValueAsString(evt));
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }
    }

    @Override
    public void increaseAgendaQuorum(Long agendaId, String jujuNum, Long quorum) {
        if (agendaId == null || jujuNum == null || quorum == null) return;

        String memberKey = memberKeyAgenda(agendaId, jujuNum);
        String totalKey  = sumKeyAgenda(agendaId);

        stringRedis.opsForValue().increment(memberKey, quorum);
        Long cur = stringRedis.opsForValue().increment(totalKey, quorum);

        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of(
                        "agendaId", agendaId,
                        "result", Map.of(
                                "current", cur == null ? 0L : cur
                        )
                )
        );

        try {
            stringRedis.convertAndSend(chAgenda(agendaId), om.writeValueAsString(evt));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Override
    public Map<String, Object> getMeetingQuorumSnapshot(Long meetingId) {
        Object raw = redisTemplate.opsForValue().get(sumKeyMeeting(meetingId));
        Long cur = toLong(raw);
        long current = cur == null ? 0L : cur;

        return Map.of("current", current);
    }

    @Override
    public Map<String, Object> getAgendaQuorumSnapshot(Long agendaId) {
        Object raw = redisTemplate.opsForValue().get(sumKeyAgenda(agendaId));
        Long cur = toLong(raw);
        long current = cur == null ? 0L : cur;


        return Map.of("current", current);
    }

    private Long toLong(Object v) {
        if (v == null) return null;
        if (v instanceof Long l) return l;
        if (v instanceof Integer i) return i.longValue();
        if (v instanceof String s) {
            try { return Long.parseLong(s); } catch (NumberFormatException ignore) { return null; }
        }
        if (v instanceof Number n) return n.longValue();
        return null;
    }
}
