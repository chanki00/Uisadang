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
    private static String doneSetKeyMeeting(Long meetingId) { return MEETING_QUORUM_KEY_PREFIX + meetingId + ":done"; }
    private static String doneSetKeyAgenda(Long agendaId)   { return AGENDA_QUORUM_KEY_PREFIX  + agendaId + ":done"; }

    public void initMeetingQuorumFromDb(Long meetingId) {
        String totalKey = sumKeyMeeting(meetingId);
        String doneKey  = doneSetKeyMeeting(meetingId);

        Long total = voteRepository.sumParticipationByMeetingId(meetingId);
        if (total == null) total = 0L;

        stringRedis.opsForValue().set(totalKey, String.valueOf(total));

        // 필요 시 멱등 Set 초기화(선택)
        stringRedis.delete(doneKey);

        // current만 포함한 update 이벤트
        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("meetingId", meetingId, "result", Map.of("current", total))
        );
        try { stringRedis.convertAndSend(chMeeting(meetingId), om.writeValueAsString(evt)); }
        catch (Exception e) { throw new RuntimeException(e); }
    }

    public void initAgendaQuorumFromDb(Long agendaId) {
        String totalKey = sumKeyAgenda(agendaId);
        String doneKey  = doneSetKeyAgenda(agendaId);

        Long total = voteRepository.sumParticipationByAgendaId(agendaId);
        if (total == null) total = 0L;

        stringRedis.opsForValue().set(totalKey, String.valueOf(total));

        // 필요 시 멱등 Set 초기화(선택)
        stringRedis.delete(doneKey);

        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("agendaId", agendaId, "result", Map.of("current", total))
        );
        try { stringRedis.convertAndSend(chAgenda(agendaId), om.writeValueAsString(evt)); }
        catch (Exception e) { throw new RuntimeException(e); }
    }

    @Override
    public void increaseMeetingQuorum(Long meetingId, String jujuNum, Long quorum) {
        if (meetingId == null || jujuNum == null || quorum == null) return;

        String totalKey = sumKeyMeeting(meetingId);
        String doneKey  = doneSetKeyMeeting(meetingId);

        // 1) jujuNum을 멱등 Set에 추가 시도 (이미 있으면 0 반환)
        Long added = stringRedis.opsForSet().add(doneKey, jujuNum);
        if (added == null || added == 0L) {
            // 중복 요청: 합계 증가 없이 종료(선택) — 필요하면 현재값을 재방송할 수 있음
            // Long cur = toLong(stringRedis.opsForValue().get(totalKey));
            // publishCurrentMeeting(meetingId, cur);
            return;
        }

        // 2) 처음 처리하는 jujuNum이면 합계 증가
        Long cur = stringRedis.opsForValue().increment(totalKey, quorum);

        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("meetingId", meetingId, "result", Map.of("current", cur == null ? 0L : cur))
        );
        try {
            stringRedis.convertAndSend(chMeeting(meetingId), om.writeValueAsString(evt));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Override
    public void increaseAgendaQuorum(Long agendaId, String jujuNum, Long quorum) {
        if (agendaId == null || jujuNum == null || quorum == null) return;

        String totalKey = sumKeyAgenda(agendaId);
        String doneKey  = doneSetKeyAgenda(agendaId);

        Long added = stringRedis.opsForSet().add(doneKey, jujuNum);
        if (added == null || added == 0L) {
            // 중복 요청: 합계 증가 없이 종료(선택적으로 현재값 재방송 가능)
            // Long cur = toLong(stringRedis.opsForValue().get(totalKey));
            // publishCurrentAgenda(agendaId, cur);
            return;
        }

        Long cur = stringRedis.opsForValue().increment(totalKey, quorum);

        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("agendaId", agendaId, "result", Map.of("current", cur == null ? 0L : cur))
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
