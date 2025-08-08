package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.RelatedJujuDto;
import com.ssafy.uisadang.backend.dto.RelatedRequest;

import java.util.List;

public interface RelatedJujuService {
    RelatedJujuDto findRelatedJujuById(Long relatedId);
    RelatedJujuDto saveRelatedJuju(Long relatedId);
    List<RelatedJujuDto> findAllByMeetingId(Long meetingId);
    List<RelatedJujuDto> findAllByFilter(Long meetingId, RelatedRequest filter);
    void deleteRelatedJuju(Long relatedId);
}
