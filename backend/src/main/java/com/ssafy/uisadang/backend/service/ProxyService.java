package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.dto.ProxyDto;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface ProxyService {
    ProxyDto createProxy(ProxyDto dto, MultipartFile file) throws IOException;
    ProxyDto getProxyById(Long proxyId);
    List<ProxyDto> getProxiesByMeetingId(Long meetingId);
    List<ProxyDto> getProxiesByMemberId(Long memberId);
    ProxyDto updateProxyStatus(Long proxyId, ProxyStatus status, String rejectionReason);
    void deleteProxy(Long proxyId) throws IOException;
}
