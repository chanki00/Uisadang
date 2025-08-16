package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;
import com.ssafy.uisadang.backend.domain.JujuListFile;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.dto.JujuCreateRequest;
import com.ssafy.uisadang.backend.dto.JujuDto;
import com.ssafy.uisadang.backend.repository.JujuListFileRepository;
import com.ssafy.uisadang.backend.repository.JujuRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JujuServiceImpl implements JujuService {

    private final JujuRepository jujuRepository;
    private final JujuListFileRepository jujuListFileRepository;
    private final MeetingRepository meetingRepository;

    @Override
    public List<JujuDto> saveJujuList(Long fileId, Long meetingId, List<JujuCreateRequest> jujuList) {
        List<Juju> jujus = new ArrayList<>();
        JujuListFile file  = jujuListFileRepository.findById(fileId).orElse(null);
        Meeting meeting = meetingRepository.findById(meetingId).orElse(null);

        System.out.println(file + " " + meeting);

        for (JujuCreateRequest jujuDto : jujuList) {
            Juju juju = new Juju();

            juju.setJujuListFile(file);
            juju.setMeeting(meeting);
            juju.setJujuNum(jujuDto.getJujuNum());
            juju.setJujuName(jujuDto.getJujuName());
            juju.setStocks(jujuDto.getStocks());
            juju.setStockType(jujuDto.getStockType());

            jujus.add(juju);
        }

        List<Juju> saved = jujuRepository.saveAll(jujus);
        List<JujuDto> ret = new ArrayList<>();
        for (Juju juju : saved) {
            ret.add(new JujuDto((juju)));
        }

        return ret;
    }

    @Override
    public JujuDto findByMeetingIdAndJujuNum(Long meetingId, String jujuNum) {

        Optional<Juju> found = jujuRepository.findByMeetingIdAndJujuNum(meetingId, jujuNum);
        System.out.println("주주넘 찾기");
        if (!found.isPresent()) {
            System.out.println("없습니다.");
            return null;
        }

        return new JujuDto(found.get());
    }

    @Override
    public List<JujuDto> findAllByMeetingId(Long meetingId) {

        List<Juju> found = jujuRepository.findAllByMeetingId(meetingId);
        List<JujuDto> ret = new ArrayList<>();
        for (Juju juju : found) {
            ret.add(new JujuDto((juju)));
        }

        return ret;
    }

    @Transactional
    @Override
    public void deleteByMeetingId(Long meetingId) {
        jujuRepository.deleteAllByMeetingId(meetingId);
    }
}
