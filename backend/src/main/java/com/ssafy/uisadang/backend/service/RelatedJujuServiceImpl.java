package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Related;
import com.ssafy.uisadang.backend.domain.RelatedJuju;
import com.ssafy.uisadang.backend.dto.RelatedJujuDto;
import com.ssafy.uisadang.backend.dto.RelatedRequest;
import com.ssafy.uisadang.backend.repository.RelatedJujuRepository;
import com.ssafy.uisadang.backend.repository.RelatedRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RelatedJujuServiceImpl implements RelatedJujuService {

    private final RelatedJujuRepository repo;
    private final RelatedRepository relatedRepo;

    @Override
    public RelatedJujuDto findRelatedJujuById(Long relatedId) {
        Optional<RelatedJuju> byId = repo.findById(relatedId);
        return new RelatedJujuDto(byId.get());
    }

    @Override
    public RelatedJujuDto saveRelatedJuju(Long relatedId) {

        Optional<Related> byId = relatedRepo.findById(relatedId);

        RelatedJuju relatedJuju = new RelatedJuju();
        relatedJuju.setRelated(byId.get());
        relatedJuju.setJujuNum(byId.get().getJujuNum());

        RelatedJuju saved = repo.save(relatedJuju);

        return new RelatedJujuDto(saved);
    }

    @Override
    public List<RelatedJujuDto> findAllByMeetingId(Long meetingId) {

        List<RelatedJuju> allByMeetingId = repo.findAllByMeetingId(meetingId);
        List<RelatedJujuDto> ret = new ArrayList<>();

        for (RelatedJuju relatedJuju : allByMeetingId) {
            ret.add(new RelatedJujuDto(relatedJuju));
        }

        return ret;
    }

    @Override
    public List<RelatedJujuDto> findAllByFilter(Long meetingId, RelatedRequest filter) {

        List<RelatedJuju> allByMeetingId = repo.findAllByMeetingIdAndJujuNum(meetingId, filter.getJujuNum());
        List<RelatedJujuDto> ret = new ArrayList<>();

        for (RelatedJuju relatedJuju : allByMeetingId) {
            ret.add(new RelatedJujuDto(relatedJuju));
        }

        return ret;
    }

    @Override
    public void deleteRelatedJuju(Long relatedId) {
        repo.deleteById(relatedId);
    }
}
