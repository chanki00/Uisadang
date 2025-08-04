package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Juju;

import java.util.List;
import java.util.Optional;

public interface JujuManageService {
    List<Juju> saveJujuList(List<Juju> jujuList);
    Optional<Juju> findByJujuNum(String jujuNum);
    List<Juju> findAllByMeetingId(Long meeting_id);
}
