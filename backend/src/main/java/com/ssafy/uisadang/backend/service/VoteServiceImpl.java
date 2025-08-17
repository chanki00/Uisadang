package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Vote;
import com.ssafy.uisadang.backend.domain.VoteResult;
import com.ssafy.uisadang.backend.dto.MyAgendaResponse;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.VoteRepository;
import com.ssafy.uisadang.backend.repository.VoteResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoteServiceImpl implements VoteService {

    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final VoteResultRepository voteResultRepository;

    @Override
    @Transactional(readOnly = true)
    public List<MyAgendaResponse> findMyAgenda(Long memberId, Long meetingId) {
        if (!meetingRepository.existsById(meetingId)) {
            return List.of(); // 또는 예외로 처리
        }
        return agendaRepository.findMyAgendaResponses(memberId, meetingId);
    }

    @Override
    public VoteResult findVoteResultByAgendaId(Long agendaId) {
        return voteResultRepository.findVoteResultByAgendaId(agendaId);
    }
}
