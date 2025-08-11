package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface SplitVoteService {

    /**
     * 새로운 불통일 의결권 행사를 신청(생성)합니다.
     *
     * @param dto 생성할 데이터가 담긴 DTO
     * @param requesterId 신청한 사용자의 ID (JWT 등에서 추출)
     * @return 생성된 데이터의 정보 (ID 포함)
     */
    SplitVoteDto createSplitVote(SplitVoteDto dto, Long requesterId);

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
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 상태를 변경할 권한이 있는지 확인해야 합니다.
     *
     * @param id              상태를 변경할 신청의 ID
     * @param status          새로운 상태 ('승인' 또는 '반려').
     * @param rejectionReason 반려 시에만 필요한 반려 사유
     * @param currentUserId   상태 변경을 요청한 사용자의 ID (권한 확인용)
     * @return 상태가 변경된 데이터 DTO
     */
    SplitVoteDto updateSplitVoteStatus(Long id, SplitVoteStatus status, String rejectionReason, Long currentUserId);

    /**
     * ID로 특정 불통일 의결권 신청을 삭제합니다.
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 신청의 소유자인지 확인해야 합니다.
     *
     * @param id            삭제할 신청의 ID
     * @param currentUserId 삭제를 요청한 사용자의 ID (권한 확인용)
     */
    void deleteSplitVote(Long id, Long currentUserId);
}
