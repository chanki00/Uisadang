package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Vote;
import com.ssafy.uisadang.backend.dto.MyAgendaResponse;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoteServiceImpl implements VoteService {

    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final VoteRepository voteRepository;

    @Override
    public List<MyAgendaResponse> findMyAgenda(Long memberId, Long meetingId) {

        Meeting meeting = meetingRepository.findById(meetingId).orElse(null);
        if (meeting == null) {
            return null;
        }

        List<Agenda> agendas = agendaRepository.findAllByMeetingId(meetingId);

        List<MyAgendaResponse> ret = new ArrayList<>();
        for (Agenda agenda : agendas) {
//            Agenda agenda = agendaRepository.findById(agendaId).orElse(null);

            Vote vote = voteRepository.findByMemberIdAndAgendaId(memberId, agenda.getId());

            if (agenda == null || vote == null) {
                continue;
            }

            MyAgendaResponse response = new MyAgendaResponse();
            response.setTitle(agenda.getTitle());
            response.setApproval(vote.getApproval());
            response.setOpposite(vote.getOpposite());
            response.setAbstain(vote.getAbstain());

            ret.add(response);
        }

        return ret;
    }
}
