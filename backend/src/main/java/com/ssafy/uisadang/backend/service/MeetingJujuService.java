package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.MeetingJujuDto;

import java.util.List;
import java.util.Optional;

public interface MeetingJujuService {
    MeetingJujuDto saveMeetingJuju(Long meetingId, Long memberId);
    Optional<MeetingJujuDto> findById(Long id);
    Optional<MeetingJujuDto> findByJujuNum(String jujuNum);
    List<MeetingJujuDto> findAllMeetingJuju();
    MeetingJujuDto updateMeetingJuju(Long id, MeetingJujuDto juju);
    void deleteMeetingJuju(Long id);
}
