package com.ssafy.uisadang.backend.service;

import java.time.LocalDateTime;
import java.util.Map;

public interface PollService {

    //    String voteKey(Long agendaId);
//    String votersKey(Long agendaId);
    void startPoll(Long agendaId);
    void loadPreVotesFromDb(Long agendaId);
    boolean hasVoted(Long agendaId, Long userId);
    void submitPreVote(Long agendaId, Long meetingId, Long userId, Map<String, Long> votes);
    void submitVote(Long agendaId, Long meetingId, Long userId, Map<String, Long> votes);
    Map<Object, Object> getResult(Long agendaId);
    void endPoll(Long agendaId, Long quorum, Long attendStocks);
    String getStatus(Long agendaId);
}
