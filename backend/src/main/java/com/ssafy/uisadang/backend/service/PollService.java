package com.ssafy.uisadang.backend.service;

import java.util.Map;

public interface PollService {

//    String voteKey(Long agendaId);
//    String votersKey(Long agendaId);
    void startPoll(Long agendaId);
    boolean hasVoted(Long agendaId, Long userId);
    void submitVote(Long agendaId, Long userId, Map<String, Long> votes);
    Map<Object, Object> getResult(Long agendaId);
    void endPoll(Long agendaId);
    String getStatus(Long agendaId);
}
