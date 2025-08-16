package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;
import com.ssafy.uisadang.backend.dto.JujuCreateRequest;
import com.ssafy.uisadang.backend.dto.JujuDto;

import java.util.List;
import java.util.Optional;

public interface JujuService {
    List<JujuDto> saveJujuList(Long fileId, Long meetingId, List<JujuCreateRequest> jujuList);
    JujuDto findByMeetingIdAndJujuNum(Long meetingId, String jujuNum);
    List<JujuDto> findAllByMeetingId(Long meetingId);
    void deleteByMeetingId(Long meetingId);
}
