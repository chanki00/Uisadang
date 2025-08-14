package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.*;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.AgendaJujuId;
import com.ssafy.uisadang.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AgendaJujuServiceImpl implements AgendaJujuService {

    private final AgendaJujuRepository agendaJujuRepository;
    private final MemberRepository memberRepository;
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final AgendaService agendaService;
    private final JujuRepository jujuRepository;
    private final SplitVoteRelationshipRepository svRepository;
    private final RelatedJujuRepository rjRepository;

    @Override
    public List<AgendaJujuDto> saveAgendaJuju(AgendaJujuCreateRequest request) {

        Juju juju = jujuRepository.findByMeetingIdAndJujuNum(request.getMeetingId(), request.getJujuNum()).orElse(null);
        Member member = memberRepository.findById(request.getMemberId()).orElse(null);
        Meeting meeting = meetingRepository.findById(request.getMeetingId()).orElse(null);
//        Agenda agenda = agendaRepository.findById(request.getAgendaId()).orElse(null);

        if (juju == null || member == null || meeting == null) {
            return null;
        }

        List<AgendaDto> agendaList = agendaService.getAgendasByMeetingId(request.getMeetingId());

        List<AgendaJuju> agendaJujuList = new ArrayList<>();
        for (AgendaDto agendaDto : agendaList) {
            AgendaJuju agendaJuju = new AgendaJuju();
            System.out.println(agendaDto.getId());
            Agenda agenda = agendaRepository.findById(agendaDto.getId()).get();
            AgendaJujuId id = new AgendaJujuId(member.getId(), meeting.getId(), agenda.getId());
            
            if (agendaJujuRepository.existsById(id)) {
                System.out.println("이미 존재");
                continue;
            }

            agendaJuju.setId(id);
            agendaJuju.setMember(member);
            agendaJuju.setMeeting(meeting);
            agendaJuju.setAgenda(agenda);
            agendaJuju.setJujuNum(request.getJujuNum());


            // 의결권수 남음
            agendaJuju.setStocks(juju.getStocks());
            RelatedJuju related = rjRepository.findByMeetingIdAndAgendaIdAndJujuNum(meeting.getId(), agenda.getId(), request.getJujuNum());
            if (related == null) {
                agendaJuju.setVoting(juju.getStocks());
            } else {
                agendaJuju.setVoting(0L);
            }


            agendaJuju.setVoting(juju.getStocks());
            SplitVoteRelationship split = svRepository.findByMeetingIdAndAgendaIdAndJujuNum(meeting.getId(), agenda.getId(), request.getJujuNum());
            if (split == null) {
                agendaJuju.setSplitVoteYn(false);
            } else {
                agendaJuju.setSplitVoteYn(true);
            }
            agendaJuju.setVotedYn(false);

            agendaJujuList.add(agendaJuju);
        }

        List<AgendaJuju> agendaJujus = agendaJujuRepository.saveAll(agendaJujuList);
        List<AgendaJujuDto> saved =  new ArrayList<>();
        for (AgendaJuju aJuju : agendaJujus) {
            saved.add(new AgendaJujuDto(aJuju));
        }

        return saved;
    }

    @Override
    public List<AgendaJujuDto> findAllByMeetingIdAndJujuNum(Long meetingId, String jujuNum) {

        List<AgendaJuju> found = agendaJujuRepository.findAllByMeeting_IdAndJujuNum(meetingId, jujuNum);
        List<AgendaJujuDto> ret = new ArrayList<>();
        for (AgendaJuju agendaJuju : found) {
            ret.add(new AgendaJujuDto(agendaJuju));
        }

        return ret;
    }

    @Override
    public List<AgendaJujuDto> findAllByMeetingId(Long meetingId) {

        List<AgendaJuju> found = agendaJujuRepository.findAllByMeeting_Id(meetingId);
        List<AgendaJujuDto> ret = new ArrayList<>();
        for (AgendaJuju agendaJuju : found) {
            ret.add(new AgendaJujuDto(agendaJuju));
        }

        return ret;
    }

    @Override
    public List<AgendaJujuDto> findByMeetingIdAndMemberId(Long meetingId, Long memberId) {

        List<AgendaJuju> found = agendaJujuRepository.findByMeeting_IdAndMember_Id(meetingId, memberId);

        List<AgendaJujuDto> ret = new ArrayList<>();
        for (AgendaJuju agendaJuju : found) {
            ret.add(new AgendaJujuDto(agendaJuju));
        }

        return ret;
    }

    @Override
    public AgendaJujuDto updateAgendaJuju(AgendaJujuId id, AgendaJujuUpdateRequest request) {
        AgendaJuju agendaJuju = agendaJujuRepository.findById(id).orElse(null);
        if (agendaJuju == null) {
            return null;
        }

        agendaJuju.setVotedYn(request.getVotedYn());
        AgendaJuju updated = agendaJujuRepository.save(agendaJuju);

        return new AgendaJujuDto(updated);
    }

    @Override
    public void deleteAgendaJuju(AgendaJujuId id) {
        agendaJujuRepository.deleteById(id);
    }
}
