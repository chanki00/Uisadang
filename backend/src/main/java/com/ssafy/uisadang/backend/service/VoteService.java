package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.VoteResult;
import com.ssafy.uisadang.backend.dto.MyAgendaResponse;

import java.util.List;

public interface VoteService {
    List<MyAgendaResponse> findMyAgenda(Long memberId, Long meetingId);
    VoteResult findVoteResultByAgendaId(Long agendaId);
}
