package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.ProposalStatus; // status enum 임포트
import com.ssafy.uisadang.backend.dto.ProposalDto;

import java.util.List;

/**
 * 주주 제안 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface ProposalService {

    /**
     * 새로운 주주 제안 정보를 DB에 저장합니다.
     *
     * @param dto        생성할 제안 정보(파일 경로, 원본명 포함)가 담긴 DTO
     * @param proposerId 제안한 사용자의 ID
     * @return 생성된 주주 제안 정보
     */
    ProposalDto createProposal(ProposalDto dto, Long proposerId);

    /**
     * ID로 특정 주주 제안을 조회합니다.
     *
     * @param id 조회할 제안의 ID
     * @return 조회된 제안 데이터 DTO
     */
    ProposalDto getProposalById(Long id);

    /**
     * 특정 총회(Meeting)에 제출된 모든 주주 제안 목록을 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 제출된 제안 목록 DTO 리스트
     */
    List<ProposalDto> getProposalsByMeetingId(Long meetingId);

    /**
     * 특정 제안자(Proposer)가 제출한 모든 주주 제안 목록을 조회합니다.
     *
     * @param proposerId 조회할 제안자의 ID
     * @return 해당 사용자가 제출한 제안 목록 DTO 리스트
     */
    List<ProposalDto> getProposalsByProposerId(Long proposerId);

    /**
     * 주주 제안의 상태(승인/반려)를 업데이트합니다.
     * (관리자 권한이 필요할 수 있습니다)
     *
     * @param proposalId    상태를 변경할 제안의 ID
     * @param status        새로운 상태 값 ('승인' 또는 '반려')
     * @param rejectReason  반려 시, 그 사유. 승인 시에는 null을 전달할 수 있습니다.
     * @return              업데이트된 제안 정보 DTO
     */
    ProposalDto updateProposalStatus(Long proposalId, ProposalStatus status, String rejectReason);

    /**
     * ID로 특정 주주 제안을 삭제합니다.
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 제안의 소유자인지 확인해야 합니다.
     *
     * @param id            삭제할 제안의 ID
     * @param currentUserId 삭제를 요청한 사용자의 ID (권한 확인용)
     */
    void deleteProposal(Long id, Long currentUserId);
}
