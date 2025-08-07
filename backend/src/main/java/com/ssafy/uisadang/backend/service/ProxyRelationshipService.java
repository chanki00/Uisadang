package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;

import java.util.List;

public interface ProxyRelationshipService {
    ProxyRelationshipDto findProxyRelationshipById(Long electronicProxyId);
    ProxyRelationshipDto saveProxyRelationship(Long electronicProxyId);
    List<ProxyRelationshipDto> findAllByMeetingId(Long meetingId);
    void deleteProxyRelationship(Long electronicProxyId);
}
