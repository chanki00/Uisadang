package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.SplitVoteRelationship;
import com.ssafy.uisadang.backend.dto.SplitVoteRelationshipDto;
import com.ssafy.uisadang.backend.dto.SplitVoteRequest;

import java.util.List;

public interface SplitVoteRelationshipService {
    SplitVoteRelationshipDto findSplitVoteRelationshipById(Long splitVoteId);
    SplitVoteRelationshipDto saveSplitVoteRelationship(Long splitVoteId);
    List<SplitVoteRelationshipDto> findAllByMeetingId(Long meetingId);
    List<SplitVoteRelationshipDto> findAllByFilter(Long meetingId, SplitVoteRequest request);
    void deleteSplitVoteRelationship(Long splitVoteId);
}
