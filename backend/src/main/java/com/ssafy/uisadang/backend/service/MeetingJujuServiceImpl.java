package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.MeetingJuju;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.*;
import com.ssafy.uisadang.backend.id.MeetingJujuId;
import com.ssafy.uisadang.backend.repository.JujuRepository;
import com.ssafy.uisadang.backend.repository.MeetingJujuRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MeetingJujuServiceImpl implements MeetingJujuService {

    private final MeetingJujuRepository meetingJujuRepository;
    private final MemberRepository memberRepository;
    private final MeetingRepository meetingRepository;
    private final JujuRepository jujuRepository;
    private final ProxyService proxyService;
    private final AgendaJujuService agendaJujuService;

    @Override
    public MeetingJujuDto saveMeetingJuju(MeetingJujuCreateRequest request) {

        Long meetingId = request.getMeetingId();
        Long memberId = request.getMemberId();

        Optional<Juju> foundJuju = jujuRepository.findByMeetingIdAndJujuNum(meetingId, request.getJujuNum());
        Optional<Meeting> foundMeeting = meetingRepository.findById(meetingId);
        Optional<Member> foundMember = memberRepository.findById(memberId);
        if (!foundJuju.isPresent() || !foundMeeting.isPresent() || !foundMember.isPresent()) {
            return null;
        }

        if (meetingJujuRepository.existsByMeeting_IdAndMember_Id(meetingId, memberId)) {
            System.out.println("이미 존재");
            return null;
        }

        Juju juju = foundJuju.get();
        Meeting meeting = foundMeeting.get();
        Member member = foundMember.get();

        MeetingJuju meetingJuju = new MeetingJuju();
        meetingJuju.setId(new MeetingJujuId(meetingId, memberId));
        meetingJuju.setMeeting(meeting);
        meetingJuju.setMember(member);
        meetingJuju.setJujuNum(juju.getJujuNum());
        meetingJuju.setStocks(juju.getStocks());
        meetingJuju.setVoting(juju.getStocks());
        meetingJuju.setName(juju.getJujuName());

        MeetingJujuDto ret = new  MeetingJujuDto(meetingJujuRepository.save(meetingJuju));

        return ret;
    }

    public int applyApprovedForMeeting(Long meetingId, Long memberId) {
        // 1) 승인된 jujuNum 목록 조회(서버 측)
        java.util.List<String> jujuNums = proxyService.getApprovedJujuNums(meetingId, memberId);
        if (jujuNums == null || jujuNums.isEmpty()) return 0;

        System.out.println("목록 찾음");

        int processed = 0;

        // 2) 각 jujuNum에 대해 기존 단건 생성 로직 재사용
        for (String jujuNum : jujuNums) {
            // MeetingJuju 생성
            MeetingJujuCreateRequest mjReq = new MeetingJujuCreateRequest();
            mjReq.setMeetingId(meetingId);
            mjReq.setMemberId(memberId);
            mjReq.setJujuNum(jujuNum);
            System.out.println(jujuNum);

            MeetingJujuDto mj = this.saveMeetingJuju(mjReq);
            if (mj != null) {
                processed++;
            }

            // 3) 동일 jujuNum으로 AgendaJuju 생성 (기존 멀티생성 메서드 재사용)
            AgendaJujuCreateRequest ajReq = new AgendaJujuCreateRequest();
            ajReq.setMeetingId(meetingId);
            ajReq.setMemberId(memberId);
            ajReq.setJujuNum(jujuNum);

            // 기존 구현은 meeting의 모든 agenda에 대해 AgendaJuju를 생성하도록 작성되어 있음
            java.util.List<AgendaJujuDto> ajList =
                    agendaJujuService.saveAgendaJuju(ajReq);
            processed += (ajList != null ? ajList.size() : 0);
        }

        System.out.println("생성 완료");

        return processed;
    }

    @Override
    public Optional<MeetingJujuDto> findById(MeetingJujuId id) {
        MeetingJujuDto ret = new MeetingJujuDto(meetingJujuRepository.findById(id).get());
        return Optional.of(ret);
    }

    @Override
    public Optional<MeetingJujuDto> findByJujuNum(String jujuNum) {
        MeetingJujuDto ret = new MeetingJujuDto(meetingJujuRepository.findByJujuNum(jujuNum).get());

        return Optional.of(ret);
    }

    @Override
    public List<MeetingJujuDto> findAllMeetingJujuByMeetingId(Long meetingId) {

        List<MeetingJujuDto> ret = new ArrayList<>();
        for (MeetingJuju juju : meetingJujuRepository.findAllByMeeting_Id(meetingId)) {
            ret.add(new MeetingJujuDto(juju));
        }

        return ret;
    }

    @Override
    public MeetingJujuDto findByMeetingIdAndMemberId(Long meetingId, Long memberId) {
        MeetingJuju found = meetingJujuRepository.findByMeeting_IdAndMember_Id(meetingId, memberId);

        if (found == null) {
            return null;
        }

        MeetingJujuDto ret = new  MeetingJujuDto(found);
        return ret;
    }

    @Override
    public MeetingJujuDto updateMeetingJujuVoice(MeetingJujuId id, MeetingJujuUpdateRequest request) {

        MeetingJuju meetingJuju = meetingJujuRepository.findById(id).orElse(null);
        if (meetingJuju == null) {
            return null;
        }

        meetingJuju.setVoice(request.getVoice());
        MeetingJuju updated = meetingJujuRepository.save(meetingJuju);

        return new MeetingJujuDto(updated);
    }

    @Override
    public void deleteMeetingJuju(MeetingJujuId id) {
        meetingJujuRepository.deleteById(id);
    }
}
