package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface SplitVoteService {

    /**
     * 새로운 불통일 의결권 행사를 신청(생성)합니다.
     * 파일이 있는 경우 파일 업로드도 함께 처리합니다.
     *
     * @param dto 생성할 데이터가 담긴 DTO
     * @param requesterId 신청한 사용자의 ID (JWT 등에서 추출)
     * @param file 사용자가 첨부한 파일 (선택 사항)
     * @return 생성된 데이터의 정보 (ID 포함)
     */
    SplitVoteDto createSplitVote(SplitVoteDto dto, Long requesterId, MultipartFile file);

    /**
     * ID로 특정 불통일 의결권 신청을 조회합니다.
     *
     * @param id 조회할 신청의 ID
     * @return 조회된 데이터 DTO
     */
    SplitVoteDto getSplitVoteById(Long id);

    /**
     * 특정 총회(Meeting)에 접수된 모든 신청 목록을 조회합니다.
     *
     * @param meetingId 총회 ID
     * @return 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByMeetingId(Long meetingId);

    /**
     * 특정 안건(Agenda)에 접수된 모든 불통일 의결권 신청 목록을 조회합니다.
     *
     * @param agendaId 조회할 안건의 ID
     * @return 해당 안건의 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByAgendaId(Long agendaId);

    /**
     * (추가된 메서드)
     * 특정 신청자(Requester)가 신청한 모든 불통일 의결권 신청 목록을 조회합니다.
     *
     * @param requesterId 조회할 신청자의 ID
     * @return 해당 사용자의 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByRequesterId(Long requesterId);

    /**
     * 신청의 상태(승인, 반려)를 변경합니다.
     *
     * @param id 상태를 변경할 신청의 ID
     * @param status 새로운 상태 ('승인' 또는 '반려'). Enum 타입을 직접 사용하여 타입 안정성을 높입니다.
     * @param rejectionReason 반려 시에만 필요한 반려 사유
     * @return 상태가 변경된 데이터 DTO
     */
    SplitVoteDto updateSplitVoteStatus(Long id, SplitVoteStatus status, String rejectionReason);

    /**
     * ID로 특정 불통일 의결권 신청을 삭제합니다.
     *
     * @param id 삭제할 신청의 ID
     */
    void deleteSplitVote(Long id);
}
