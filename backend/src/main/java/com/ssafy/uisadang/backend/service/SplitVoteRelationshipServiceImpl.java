package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.SplitVote;
import com.ssafy.uisadang.backend.domain.SplitVoteRelationship;
import com.ssafy.uisadang.backend.dto.SplitVoteRelationshipDto;
import com.ssafy.uisadang.backend.dto.SplitVoteRequest;
import com.ssafy.uisadang.backend.repository.SplitVoteRelationshipRepository;
import com.ssafy.uisadang.backend.repository.SplitVoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class SplitVoteRelationshipServiceImpl implements SplitVoteRelationshipService {

    private final SplitVoteRelationshipRepository repo;
    private final SplitVoteRepository svRepo;

    @Override
    @Transactional(readOnly = true)
    public SplitVoteRelationshipDto findSplitVoteRelationshipById(Long splitVoteId) {
        Optional<SplitVoteRelationship> byId = repo.findById(splitVoteId);
        if (!byId.isPresent()) {
            return null;
        }


        return new  SplitVoteRelationshipDto(byId.get());
    }

    @Override
    public SplitVoteRelationshipDto saveSplitVoteRelationship(Long splitVoteId) {
        Optional<SplitVote> byId = svRepo.findById(splitVoteId);

        SplitVoteRelationship splitVoteRelationship = new SplitVoteRelationship();
        splitVoteRelationship.setSplitVote(byId.get());
        splitVoteRelationship.setJujuNum(byId.get().getJujuNum());

        SplitVoteRelationship saved = repo.save(splitVoteRelationship);

        return new SplitVoteRelationshipDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteRelationshipDto> findAllByMeetingId(Long meetingId) {

        List<SplitVoteRelationship> allByMeetingId = repo.findAllByMeetingId(meetingId);
        List<SplitVoteRelationshipDto> ret = new ArrayList<>();

        for (SplitVoteRelationship splitVoteRelationship : allByMeetingId) {
            ret.add(new SplitVoteRelationshipDto(splitVoteRelationship));
        }

        return ret;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteRelationshipDto> findAllByFilter(Long meetingId, SplitVoteRequest request) {
        List<SplitVoteRelationship> allByMeetingId = repo.findAllByMeetingIdAndJujuNum(meetingId, request.getJujuNum());
        List<SplitVoteRelationshipDto> ret = new ArrayList<>();

        for (SplitVoteRelationship splitVoteRelationship : allByMeetingId) {
            ret.add(new SplitVoteRelationshipDto(splitVoteRelationship));
        }

        return ret;
    }

    @Override
    public void deleteSplitVoteRelationship(Long splitVoteId) {
        repo.deleteById(splitVoteId);
    }
}
