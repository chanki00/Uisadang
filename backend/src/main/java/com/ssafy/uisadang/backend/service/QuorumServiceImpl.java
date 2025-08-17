package com.ssafy.uisadang.backend.service;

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

    private final RedisTemplate<String, Long> redisTemplate; // 남겨두되, 조회도 stringRedis로 수행
    private final StringRedisTemplate stringRedis;
    private final ObjectMapper om = new ObjectMapper();

    private static final String MEETING_QUORUM_KEY_PREFIX = "meeting:quorum:";
    private static final String AGENDA_QUORUM_KEY_PREFIX  = "agenda:quorum:";

    private static String sumKeyMeeting(Long meetingId) { return MEETING_QUORUM_KEY_PREFIX + meetingId + ":_sum"; }
    private static String sumKeyAgenda(Long agendaId)   { return AGENDA_QUORUM_KEY_PREFIX  + agendaId + ":_sum"; }

    private static String chMeeting(Long meetingId) { return "quorum:meeting:" + meetingId; }
    private static String chAgenda(Long agendaId)   { return "quorum:agenda:" + agendaId; }

    private static String doneSetKeyMeeting(Long meetingId) { return MEETING_QUORUM_KEY_PREFIX + meetingId + ":done"; }
    private static String doneSetKeyAgenda(Long agendaId)   { return AGENDA_QUORUM_KEY_PREFIX  + agendaId + ":done"; }

    @Override
    public void initMeetingQuorumFromDb(Long meetingId) {
        String totalKey = sumKeyMeeting(meetingId);
        String doneKey  = doneSetKeyMeeting(meetingId);

        Long total = voteRepository.sumParticipationByMeetingId(meetingId);
        if (total == null) total = 0L;

        stringRedis.opsForValue().set(totalKey, String.valueOf(total));
        stringRedis.delete(doneKey); // 정책에 맞게 멱등 초기화
        publishMeetingCurrent(meetingId, total);
    }

    @Override
    public void initAgendaQuorumFromDb(Long agendaId) {
        String totalKey = sumKeyAgenda(agendaId);
        String doneKey  = doneSetKeyAgenda(agendaId);

        Long total = voteRepository.sumParticipationByAgendaId(agendaId);
        if (total == null) total = 0L;

        stringRedis.opsForValue().set(totalKey, String.valueOf(total));
        stringRedis.delete(doneKey); // 정책에 맞게 멱등 초기화
        publishAgendaCurrent(agendaId, total);
    }

    @Override
    public void increaseMeetingQuorum(Long meetingId, String jujuNum, Long quorum) {
        if (meetingId == null || jujuNum == null || quorum == null) return;
        String totalKey = sumKeyMeeting(meetingId);
        String doneKey  = doneSetKeyMeeting(meetingId);

        Long added = stringRedis.opsForSet().add(doneKey, jujuNum);
        if (added == null || added == 0L) return; // 이미 처리된 주주

        Long cur = stringRedis.opsForValue().increment(totalKey, quorum);
        publishMeetingCurrent(meetingId, cur);
    }

    @Override
    public void increaseAgendaQuorum(Long agendaId, String jujuNum, Long quorum) {
        if (agendaId == null || jujuNum == null || quorum == null) return;
        String totalKey = sumKeyAgenda(agendaId);
        String doneKey  = doneSetKeyAgenda(agendaId);

        Long added = stringRedis.opsForSet().add(doneKey, jujuNum);
        if (added == null || added == 0L) return;

        Long cur = stringRedis.opsForValue().increment(totalKey, quorum);
        publishAgendaCurrent(agendaId, cur);
    }

    @Override
    public Map<String, Object> getMeetingQuorumSnapshot(Long meetingId) {
        String key = sumKeyMeeting(meetingId);
        String raw = stringRedis.opsForValue().get(key);
        Long cur = toLong(raw);
        long current = cur == null ? 0L : cur;
        return Map.of("current", current);
    }

    @Override
    public Map<String, Object> getAgendaQuorumSnapshot(Long agendaId) {
        String key = sumKeyAgenda(agendaId);
        String raw = stringRedis.opsForValue().get(key);
        Long cur = toLong(raw);
        long current = cur == null ? 0L : cur;
        return Map.of("current", current);
    }

    private void publishMeetingCurrent(Long meetingId, Long cur) {
        long current = cur == null ? 0L : cur;
        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("meetingId", meetingId, "result", Map.of("current", current))
        );
        try { stringRedis.convertAndSend(chMeeting(meetingId), om.writeValueAsString(evt)); }
        catch (Exception e) { throw new RuntimeException(e); }
    }
    private void publishAgendaCurrent(Long agendaId, Long cur) {
        long current = cur == null ? 0L : cur;
        Map<String, Object> evt = Map.of(
                "type", "update",
                "payload", Map.of("agendaId", agendaId, "result", Map.of("current", current))
        );
        try { stringRedis.convertAndSend(chAgenda(agendaId), om.writeValueAsString(evt)); }
        catch (Exception e) { throw new RuntimeException(e); }
    }

    private Long toLong(Object v) {
        if (v == null) return null;
        if (v instanceof Long l) return l;
        if (v instanceof Integer i) return i.longValue();
        if (v instanceof String s) { try { return Long.parseLong(s); } catch (NumberFormatException ignore) { return null; } }
        if (v instanceof Number n) return n.longValue();
        return null;
    }
}
