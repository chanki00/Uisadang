package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;
import com.ssafy.uisadang.backend.domain.MeetingJuju;
import com.ssafy.uisadang.backend.dto.MeetingJujuDto;
import com.ssafy.uisadang.backend.repository.JujuManageRepository;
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
    private final JujuManageRepository jujuManageRepository;

    @Override
    public MeetingJujuDto saveMeetingJuju(Long meetingId, Long memberId) {

//        Juju = jujuManageRepository.findBy

        MeetingJuju meetingJuju = new MeetingJuju();
        meetingJuju.setMember(memberRepository.findById(memberId).get());
        meetingJuju.setMeeting(meetingRepository.findById(meetingId).get());


//        MeetingJuju meetingJuju = new MeetingJuju();
//        meetingJuju.setMember(memberRepository.findById(juju.getMemberId()).get());
//        meetingJuju.setMeeting(meetingRepository.findById(juju.getMeetingId()).get());
//        meetingJuju.setJujuNum(juju.getJujuNum());
//        meetingJuju.setStocks(juju.getStocks());
//        meetingJuju.setVoting(juju.getVoting());
//        meetingJuju.setVoice(juju.getVoice());
//        meetingJuju.setName(juju.getName());

        MeetingJujuDto ret = new  MeetingJujuDto(meetingJujuRepository.save(meetingJuju));

        return ret;
    }

    @Override
    public Optional<MeetingJujuDto> findById(Long id) {
        MeetingJujuDto ret = new MeetingJujuDto(meetingJujuRepository.findById(id).get());
        return Optional.of(ret);
    }

    @Override
    public Optional<MeetingJujuDto> findByJujuNum(String jujuNum) {
        MeetingJujuDto ret = new MeetingJujuDto(meetingJujuRepository.findByJujuNum(jujuNum).get());

        return Optional.of(ret);
    }

    @Override
    public List<MeetingJujuDto> findAllMeetingJuju() {

        List<MeetingJujuDto> ret = new ArrayList<>();
        for (MeetingJuju juju : meetingJujuRepository.findAll()) {
            ret.add(new MeetingJujuDto(juju));
        }

        return ret;
    }

    @Override
    public MeetingJujuDto updateMeetingJuju(Long id, MeetingJujuDto juju) {
        return null;
    }

    @Override
    public void deleteMeetingJuju(Long id) {
        meetingJujuRepository.deleteById(id);
    }
}
