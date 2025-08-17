package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.domain.Proxy;
import com.ssafy.uisadang.backend.dto.ProxyDto;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface ProxyService {
    /**
     * 새로운 위임장 정보를 등록합니다. (서비스단에서 인증)
     *
     * @param dto    생성할 위임장 정보가 담긴 DTO
     * @param userId 위임장을 생성하는 사용자(위임자)의 ID
     * @return 생성된 위임장 정보
     */
    ProxyDto createProxy(ProxyDto dto, Long userId);

    /**
     * ID로 특정 위임장을 조회합니다.
     * (참고: 접근 권한은 SecurityConfig 또는 @PreAuthorize를 통해 제어됩니다.)
     *
     * @param proxyId 조회할 위임장의 ID
     * @return 조회된 위임장 정보
     */
    ProxyDto getProxyById(Long proxyId);

    /**
     * 특정 총회에 제출된 모든 위임장 목록을 조회합니다.
     * (참고: 접근 권한은 SecurityConfig 또는 @PreAuthorize를 통해 제어됩니다.)
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 제출된 위임장 목록
     */
    List<ProxyDto> getProxiesByMeetingId(Long meetingId);

    /**
     * 특정 회원(대리인)에게 위임된 모든 위임장 목록을 조회합니다.
     * (참고: 접근 권한은 SecurityConfig 또는 @PreAuthorize를 통해 제어됩니다.)
     *
     * @param memberId 조회할 대리인의 회원 ID
     * @return 해당 대리인에게 위임된 위임장 목록
     */
    List<ProxyDto> getProxiesByMemberId(Long memberId);

    boolean existsByMeetingIdAndMemberIdAndStatus(Long meetingId, Long memberId, ProxyStatus status);
    List<String> getApprovedJujuNums(Long meetingId, Long memberId);

    /**
     * 특정 위임장의 상태를 변경합니다.
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 상태를 변경할 권한이 있는지 확인해야 합니다.
     *
     * @param proxyId         상태를 변경할 위임장의 ID
     * @param status          새로운 상태 (승인/반려)
     * @param rejectionReason 반려 시 사유
     * @param currentUserId   상태 변경을 요청한 사용자의 ID (권한 확인용)
     * @return 상태가 변경된 위임장 정보
     */
    ProxyDto updateProxyStatus(Long proxyId, ProxyStatus status, String rejectionReason, Long currentUserId);

    /**
     * 특정 위임장을 삭제합니다.
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 위임장을 삭제할 권한이 있는지 확인해야 합니다.
     *
     * @param proxyId       삭제할 위임장의 ID
     * @param currentUserId 삭제를 요청한 사용자의 ID (권한 확인용)
     */
    void deleteProxy(Long proxyId, Long currentUserId);
}
