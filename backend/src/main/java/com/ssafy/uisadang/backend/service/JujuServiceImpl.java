package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;
import com.ssafy.uisadang.backend.repository.JujuRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JujuServiceImpl implements JujuService {

    private final JujuRepository jujuRepository;

    @Override
    public List<Juju> saveJujuList(List<Juju> jujuList) {
        return jujuRepository.saveAll(jujuList);
    }

    @Override
    public Optional<Juju> findByJujuNum(String jujuNum) {
        return  jujuRepository.findByJujuNum(jujuNum);
    }

    @Override
    public List<Juju> findAllByMeetingId(Long meetingId) {
        return jujuRepository.findAllByMeetingId(meetingId);
    }
}
