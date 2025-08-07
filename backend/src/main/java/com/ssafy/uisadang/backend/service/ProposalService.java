package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.ProposalDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 주주 제안 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface ProposalService {

    /**
     * 새로운 주주 제안을 생성합니다.
     * 파일이 있는 경우 파일 업로드도 함께 처리합니다.
     *
     * @param dto 생성할 제안 데이터가 담긴 DTO
     * @param proposerId 제안한 사용자의 ID (JWT 등에서 추출)
     * @param file 함께 업로드된 증빙 파일 (선택 사항)
     * @return 생성된 주주 제안 정보 (ID 및 파일 경로 포함)
     */
    ProposalDto createProposal(ProposalDto dto, Long proposerId, MultipartFile file);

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
     * ID로 특정 주주 제안을 삭제합니다.
     *
     * @param id 삭제할 제안의 ID
     */
    void deleteProposal(Long id);
}
