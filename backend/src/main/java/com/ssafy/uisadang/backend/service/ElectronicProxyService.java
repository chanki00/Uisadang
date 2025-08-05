package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.ElectronicProxyDto;
import java.util.List;
import java.util.Optional;

public interface ElectronicProxyService {

    /**
     * 새로운 전자위임장을 제출(생성)합니다.
     *
     * @param electronicProxyDto 생성할 전자위임장 정보를 담은 DTO
     * @return 생성된 전자위임장 정보를 담은 DTO
     */
    ElectronicProxyDto createProxy(ElectronicProxyDto electronicProxyDto);

    /**
     * ID로 특정 전자위임장을 조회합니다.
     *
     * @param proxyId 조회할 전자위임장의 ID
     * @return 조회된 전자위임장 DTO (존재하지 않으면 Optional.empty())
     */
    Optional<ElectronicProxyDto> getProxyById(Long proxyId);

    /**
     * 특정 총회(meeting)에 제출된 모든 전자위임장 목록을 조회합니다.
     *
     * @param meetingId 총회의 ID
     * @return 해당 총회에 속한 전자위임장 DTO 목록
     */
    List<ElectronicProxyDto> getProxiesByMeetingId(Long meetingId);

    // --- 👇 [추가된 부분] 위임자별 조회 기능 ---
    /**
     * 특정 위임 대상자(delegate)에게 위임된 모든 전자위임장 목록을 조회합니다.
     *
     * @param delegateId 위임 대상자의 ID
     * @return 해당 위임 대상자에게 속한 전자위임장 DTO 목록
     */
    List<ElectronicProxyDto> getProxiesByDelegateId(Long delegateId);

    /**
     * 전자위임장의 상태(승인/반려)를 업데이트합니다.
     * 관리자가 위임장을 심사하는 기능 등에 사용됩니다.
     *
     * @param proxyId 대상 전자위임장의 ID
     * @param status 변경할 상태
     * @param rejectionReason 반려 사유 (반려 시에만 사용)
     * @return 업데이트된 전자위임장 DTO
     */
    ElectronicProxyDto updateProxyStatus(Long proxyId, String status, String rejectionReason);

    /**
     * ID로 전자위임장을 삭제합니다.
     * 제출자가 위임장을 철회하는 경우 등에 사용될 수 있습니다.
     *
     * @param proxyId 삭제할 전자위임장의 ID
     */
    void deleteProxy(Long proxyId);
}
