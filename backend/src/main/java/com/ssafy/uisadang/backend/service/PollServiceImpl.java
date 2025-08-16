package com.ssafy.uisadang.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.repository.VoteRepository;
import com.ssafy.uisadang.backend.repository.VoteResultRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class PollServiceImpl implements PollService {
    private final StringRedisTemplate redis;
    private final VoteRepository voteRepository;
    private final VoteResultRepository voteResultRepository;
    private final ObjectMapper mapper;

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

    @Transactional(readOnly = true)
    @Override
    public void loadPreVotesFromDb(Long agendaId) {
        // 예: VoteRepository에 사전투표 목록 조회 메서드 추가
        List<Map<String, Object>> preVotes = voteRepository.findPreVotesByAgendaId(agendaId);
        if (preVotes == null || preVotes.isEmpty()) return;

        // 사전투표 데이터 반영
        String voters = votersKey(agendaId);
        String key = pollKey(agendaId);
        for (Map<String, Object> vote : preVotes) {
            Long memberId = (Long) vote.get("memberId");
            Long yes = toLong(vote.get("approval"));
            Long no = toLong(vote.get("opposite"));
            Long ab = toLong(vote.get("abstain"));

            System.out.println("yes: " + yes);
            System.out.println("no: " + no);
            System.out.println("ab: " + ab);

            // 이미 투표한 사람 등록
            redis.opsForSet().add(voters, memberId.toString());

            if (yes > 0) redis.opsForHash().increment(key, "찬성", yes);
            if (no  > 0) redis.opsForHash().increment(key, "반대", no);
            if (ab  > 0) redis.opsForHash().increment(key, "기권", ab);
        }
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
    @Transactional(propagation = Propagation.REQUIRED)
    public void submitPreVote(Long agendaId, Long meetingId, Long userId, Map<String, Long> votes) {
        long yes = Math.max(0, votes.getOrDefault("찬성", 0L));
        long no  = Math.max(0, votes.getOrDefault("반대", 0L));
        long ab  = Math.max(0, votes.getOrDefault("기권", 0L));

        LocalDateTime now = LocalDateTime.now();

        // DB upsert
        voteRepository.upsertMemberVote(meetingId, agendaId, userId, yes, no, ab, now);


    }

    @Override
    @Transactional
    public void submitVote(Long agendaId, Long meetingId, Long userId, Map<String, Long> votes) {

        String status = redis.opsForValue().get(statusKey(agendaId));
        if (!"started".equals(status)) {
            throw new IllegalStateException("현재 투표 가능 상태가 아닙니다.");
        }
//        Long added = redis.opsForSet().add(votersKey(agendaId), userId.toString());
//        if (added == null || added == 0) {
//            throw new IllegalStateException("이미 투표했습니다.");
//        }

        String key = pollKey(agendaId);
        long yes = Math.max(0, votes.getOrDefault("찬성", 0L));
        long no  = Math.max(0, votes.getOrDefault("반대", 0L));
        long ab  = Math.max(0, votes.getOrDefault("기권", 0L));

        if (yes > 0) redis.opsForHash().increment(key, "찬성", yes);
        if (no  > 0) redis.opsForHash().increment(key, "반대", no);
        if (ab  > 0) redis.opsForHash().increment(key, "기권", ab);

        Map<String, Object> record = new HashMap<>();
        record.put("찬성", yes);
        record.put("반대", no);
        record.put("기권", ab);
        LocalDateTime now = LocalDateTime.now();
        record.put("at", now);
        try {
            String json = mapper.writeValueAsString(record);
            redis.opsForValue().set("vote:" + agendaId + ":by:" + userId, json);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("투표 기록 직렬화 실패", e);
        }

        // DB upsert
        voteRepository.upsertMemberVote(meetingId, agendaId, userId, yes, no, ab, now);
    }

    @Override
    public Map<Object, Object> getResult(Long agendaId) {
        return redis.opsForHash().entries(pollKey(agendaId));
    }

    @Override
    public void endPoll(Long agendaId, Long quorum, Long attendStocksOverride) {
        redis.opsForValue().set(statusKey(agendaId), "ended");

        // 2) Redis에서 최종 집계 읽기
        Map<Object, Object> result = redis.opsForHash().entries(pollKey(agendaId));
        Long approval = toLong(result.get("찬성"));
        Long opposite = toLong(result.get("반대"));
        Long abstain = toLong(result.get("기권"));

        // 3) 출석 주식 수/표 수 계산 (정책에 맞게 조정)
        Long attendStocks = attendStocksOverride;
        if (attendStocks == null) {
            Set<String> voters = redis.opsForSet().members(votersKey(agendaId));
            attendStocks = voters != null ? (long) voters.size() : 0L; // 인원수 기준 예시
        }

        Long voteStocks = approval + opposite + abstain;
        Long q = quorum != null ? quorum : 0L;

        // 4) DB에 최종 집계 UPSERT
        upsertFinalResultShortTx(agendaId, approval, opposite, abstain, q, attendStocks, voteStocks);

        // 5) 필요 시 Redis 정리(정책에 따라 TTL 또는 삭제)
//        redis.delete(statusKey(agendaId));
//        redis.delete(pollKey(agendaId));
//        redis.delete(votersKey(agendaId));
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void upsertFinalResultShortTx(Long agendaId,
                                         Long approval, Long opposite, Long abstain,
                                         Long quorum, Long attendStocks, Long voteStocks) {
        try {
            voteResultRepository.upsertResult(agendaId, approval, opposite, abstain, quorum, attendStocks, voteStocks);
        } catch (DataIntegrityViolationException e) {
            log.warn("endPoll upsert conflict: agendaId={}", agendaId);
        }
    }

    private Long toLong(Object o) {
        if (o == null) return 0L;
        if (o instanceof Number n) return n.longValue();
        try { return Long.parseLong(String.valueOf(o)); } catch (Exception e) { return 0L; }
    }

    @Override
    public String getStatus(Long agendaId) {
        return redis.opsForValue().get(statusKey(agendaId));
    }
}
