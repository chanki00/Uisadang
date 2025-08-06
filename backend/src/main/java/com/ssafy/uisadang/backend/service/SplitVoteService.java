package com.ssafy.uisadang.backend.service;;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;

import java.util.List;

public interface SplitVoteService {

    /**
     * 새로운 불통일 의결권 행사를 신청(생성)합니다.
     * @param splitVoteDto 생성할 데이터가 담긴 DTO
     * @return 생성된 데이터의 정보 (ID 포함)
     */
    SplitVoteDto createSplitVote(SplitVoteDto splitVoteDto);

    /**
     * ID로 특정 불통일 의결권 신청을 조회합니다.
     * @param id 조회할 신청의 ID
     * @return 조회된 데이터 DTO
     */
    SplitVoteDto getSplitVoteById(Long id);

    /**
     * 특정 총회(Meeting)에 접수된 모든 신청 목록을 조회합니다.
     * @param meetingId 총회 ID
     * @return 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByMeetingId(Long meetingId);

    /**
     * 신청의 상태(승인, 반려)를 변경합니다.
     * @param id 상태를 변경할 신청의 ID
     * @param status 새로운 상태 ('승인' 또는 '반려')
     * @param rejectionReason 반려 시 필요한 반려 사유
     * @return 상태가 변경된 데이터 DTO
     */
    SplitVoteDto updateSplitVoteStatus(Long id, String status, String rejectionReason);

    /**
     * ID로 특정 불통일 의결권 신청을 삭제합니다.
     * @param id 삭제할 신청의 ID
     */
    void deleteSplitVote(Long id);

    /**
     * 특정 안건(Agenda)에 접수된 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param agendaId 조회할 안건의 ID
     * @return 해당 안건의 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByAgendaId(Long agendaId);

    /**
     * 특정 주주가 신청한 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param jujuNum 조회할 주주의 번호
     * @return 해당 주주의 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByJujuNum(String jujuNum);

    /**
     * 특정 상태(대기, 승인, 반려)의 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param status 조회할 상태 (Enum)
     * @return 해당 상태의 신청 목록 DTO 리스트
     */
    List<SplitVoteDto> getSplitVotesByStatus(SplitVoteStatus status);

    /**
     * 특정 총회에서 특정 주주가 신청한 단일 신청 건을 조회합니다.
     * @param meetingId 총회 ID
     * @param jujuNum 주주 번호
     * @return 조회된 단일 신청 데이터 DTO
     */
    SplitVoteDto getSplitVoteByMeetingAndJuju(Long meetingId, String jujuNum);
}
