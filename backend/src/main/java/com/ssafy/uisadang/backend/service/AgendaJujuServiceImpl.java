package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.*;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.AgendaJujuId;
import com.ssafy.uisadang.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AgendaJujuServiceImpl implements AgendaJujuService {

    private final AgendaJujuRepository agendaJujuRepository;
    private final MemberRepository memberRepository;
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final AgendaService agendaService;
    private final JujuRepository jujuRepository;

    // 새로 필요(예시): Related, SplitVote를 통해 agendaId를 역으로 모을 리포지토리
    private final RelatedRepository relatedRepository;
    private final SplitVoteRepository splitVoteRepository;

    @Override
    @Transactional
    public List<AgendaJujuDto> saveAgendaJuju(AgendaJujuCreateRequest request) {
        Long meetingId = request.getMeetingId();
        String jujuNum = request.getJujuNum();

        Juju juju = jujuRepository.findByMeetingIdAndJujuNum(meetingId, jujuNum)
                .orElseThrow(() -> new IllegalArgumentException("Juju not found"));
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new IllegalArgumentException("Member not found"));
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new IllegalArgumentException("Meeting not found"));

        // 1) 미팅의 Agenda 목록을 한 번에 로드
        List<AgendaDto> agendaDtos = agendaService.getAgendasByMeetingId(meetingId);
        List<Long> agendaIds = agendaDtos.stream().map(AgendaDto::getId).toList();

        if (agendaIds.isEmpty()) {
            return Collections.emptyList();
        }

        // 2) Related/SplitVote를 통해 agendaId 집합을 준비(related: voting=0 대상, split: splitVoteYn=true 대상)
        // 실제 구현은 스키마에 맞춰 쿼리를 작성하세요.
        // 예시: relatedRepository.findAgendaIdsByMeetingIdAndJujuNum(meetingId, jujuNum)
        Set<Long> relatedAgendaIds = new HashSet<>(
                relatedRepository.findAgendaIdsByMeetingIdAndJujuNum(meetingId, jujuNum)
        );
        Set<Long> splitAgendaIds = new HashSet<>(
                splitVoteRepository.findAgendaIdsByMeetingIdAndJujuNum(meetingId, jujuNum)
        );

        // 3) 이미 존재하는 AgendaJuju를 한 번에 조회해서 중복 제거
        List<AgendaJujuId> candidateIds = agendaIds.stream()
                .map(aid -> new AgendaJujuId(member.getId(), meeting.getId(), aid))
                .toList();
        Set<AgendaJujuId> existingIds = agendaJujuRepository.findAllByIdIn(candidateIds).stream()
                .map(AgendaJuju::getId)
                .collect(Collectors.toSet());

        // 4) 신규만 생성(엔티티 참조가 필요한 경우 Agenda를 한 번에 findAllById로 로드)
        Map<Long, Agenda> agendaMap = agendaRepository.findAllById(agendaIds).stream()
                .collect(Collectors.toMap(Agenda::getId, a -> a));

        List<AgendaJuju> toInsert = new ArrayList<>(agendaIds.size());
        for (Long aid : agendaIds) {
            AgendaJujuId id = new AgendaJujuId(member.getId(), meeting.getId(), aid);
            if (existingIds.contains(id)) {
                continue;
            }
            Agenda agenda = agendaMap.get(aid);
            if (agenda == null) {
                continue;
            }

            AgendaJuju aj = new AgendaJuju();
            aj.setId(id);
            aj.setMember(member);
            aj.setMeeting(meeting);
            aj.setAgenda(agenda);
            aj.setJujuNum(jujuNum);

            aj.setStocks(juju.getStocks());
            // related이면 voting=0, 아니면 stocks
            aj.setVoting(relatedAgendaIds.contains(aid) ? 0L : juju.getStocks());
            // split 대상이면 true
            aj.setSplitVoteYn(splitAgendaIds.contains(aid));
            aj.setVotedYn(false);

            toInsert.add(aj);
        }

        if (toInsert.isEmpty()) {
            return Collections.emptyList();
        }

        // 5) UNIQUE(member_id, meeting_id, agenda_id) 전제로 레이스 흡수
        List<AgendaJuju> saved;
        try {
            saved = agendaJujuRepository.saveAll(toInsert);
        } catch (DataIntegrityViolationException e) {
            log.warn("Race on AgendaJuju insert, retrying select: {}", e.getMessage());
            saved = agendaJujuRepository.findAllByIdIn(candidateIds);
        }

        return saved.stream().map(AgendaJujuDto::new).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AgendaJujuDto> findAllByMeetingIdAndJujuNum(Long meetingId, String jujuNum) {
        List<AgendaJuju> found = agendaJujuRepository.findAllByMeeting_IdAndJujuNum(meetingId, jujuNum);
        return found.stream().map(AgendaJujuDto::new).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AgendaJujuDto> findAllByMeetingId(Long meetingId) {
        List<AgendaJuju> found = agendaJujuRepository.findAllByMeeting_Id(meetingId);
        return found.stream().map(AgendaJujuDto::new).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AgendaJujuDto> findByMeetingIdAndMemberId(Long meetingId, Long memberId) {
        List<AgendaJuju> found = agendaJujuRepository.findByMeeting_IdAndMember_Id(meetingId, memberId);
        return found.stream().map(AgendaJujuDto::new).toList();
    }

    @Override
    @Transactional
    public AgendaJujuDto updateAgendaJuju(AgendaJujuId id, AgendaJujuUpdateRequest request) {
        AgendaJuju agendaJuju = agendaJujuRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("AgendaJuju not found"));
        agendaJuju.setVotedYn(request.getVotedYn());
        AgendaJuju updated = agendaJujuRepository.save(agendaJuju);
        return new AgendaJujuDto(updated);
    }

    @Override
    @Transactional
    public void deleteAgendaJuju(AgendaJujuId id) {
        agendaJujuRepository.deleteById(id);
    }
}
