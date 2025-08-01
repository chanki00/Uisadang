package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;
import com.ssafy.uisadang.backend.repository.JujuManageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JujuManageServiceImpl implements JujuManageService {

    private final JujuManageRepository jujuManageRepository;

    @Override
    public List<Juju> saveJujuList(List<Juju> jujuList) {
        return jujuManageRepository.saveAll(jujuList);
    }

    @Override
    public Optional<Juju> findByJujuNum(String jujuNum) {
        return  jujuManageRepository.findByJujuNum(jujuNum);
    }

    @Override
    public List<Juju> findAllByMeetingId(Long meeting_id) {
        return jujuManageRepository.findAllByMeetingId(meeting_id);
    }
}
