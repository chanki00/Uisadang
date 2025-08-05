package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.MeetingJuju;
import com.ssafy.uisadang.backend.dto.MeetingJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.MeetingJujuDto;

import java.util.List;
import java.util.Optional;

public interface MeetingJujuService {
    MeetingJujuDto saveMeetingJuju(MeetingJujuCreateRequest request);
    Optional<MeetingJujuDto> findById(Long id);
    Optional<MeetingJujuDto> findByJujuNum(String jujuNum);
    List<MeetingJujuDto> findAllMeetingJujuByMeetingId(Long meetingId);
    MeetingJujuDto updateMeetingJuju(Long id, MeetingJujuDto juju);
    void deleteMeetingJuju(Long id);
    MeetingJujuDto findByMeetingIdAndMemberId(Long meetingId, Long memberId);
}
