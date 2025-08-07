package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;

import java.util.List;

public interface ProxyRelationshipService {
    ProxyRelationshipDto findProxyRelationshipById(Long ProxyId);
    ProxyRelationshipDto saveProxyRelationship(Long ProxyId);
    List<ProxyRelationshipDto> findAllByMeetingId(Long meetingId);
    void deleteProxyRelationship(Long ProxyId);
}
