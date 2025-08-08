package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.AgendaJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.AgendaJujuId;

import java.util.List;

public interface AgendaJujuService {
    List<AgendaJujuDto> saveAgendaJuju(AgendaJujuCreateRequest request);
    List<AgendaJujuDto> findAllByMeetingIdAndJujuNum(Long meetingId, String jujuNum);
    List<AgendaJujuDto> findAllByMeetingId(Long meetingId);
    List<AgendaJujuDto> findByMeetingIdAndMemberId(Long meetingId, Long memberId);
    AgendaJujuDto updateAgendaJuju(AgendaJujuId id, AgendaJujuUpdateRequest request);
    void deleteAgendaJuju(AgendaJujuId id);
}
