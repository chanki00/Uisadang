package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.MeetingJuju;
import com.ssafy.uisadang.backend.dto.MeetingJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.MeetingJujuDto;
import com.ssafy.uisadang.backend.dto.MeetingJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.MeetingJujuId;

import java.util.List;
import java.util.Optional;

public interface MeetingJujuService {
    MeetingJujuDto saveMeetingJuju(MeetingJujuCreateRequest request);
    Optional<MeetingJujuDto> findById(MeetingJujuId id);
    Optional<MeetingJujuDto> findByJujuNum(String jujuNum);
    List<MeetingJujuDto> findAllMeetingJujuByMeetingId(Long meetingId);
    MeetingJujuDto updateMeetingJujuVoice(MeetingJujuId id, MeetingJujuUpdateRequest request);
    void deleteMeetingJuju(MeetingJujuId id);
    MeetingJujuDto findByMeetingIdAndMemberId(Long meetingId, Long memberId);
    int applyApprovedForMeeting(Long meetingId, Long memberId);
}
