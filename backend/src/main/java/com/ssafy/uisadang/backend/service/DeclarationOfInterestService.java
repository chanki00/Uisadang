package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.DeclarationOfInterestDto;

import java.util.List;

/**
 * 이해관계자 신고 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface DeclarationOfInterestService {

    /**
     * 새로운 이해관계자 신고를 생성합니다.
     *
     * @param dto 생성할 신고 데이터가 담긴 DTO
     * @return 생성된 신고의 정보 (ID 포함)
     */
    DeclarationOfInterestDto createDeclaration(DeclarationOfInterestDto dto);

    /**
     * ID로 특정 이해관계자 신고를 조회합니다.
     *
     * @param id 조회할 신고의 ID
     * @return 조회된 신고 데이터 DTO
     */
    DeclarationOfInterestDto getDeclarationById(Long id);

    /**
     * 특정 총회(Meeting)에 접수된 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 접수된 신고 목록 DTO 리스트
     */
    List<DeclarationOfInterestDto> getDeclarationsByMeetingId(Long meetingId);

    /**
     * 특정 안건(Agenda)에 접수된 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param agendaId 조회할 안건의 ID
     * @return 해당 안건에 접수된 신고 목록 DTO 리스트
     */
    List<DeclarationOfInterestDto> getDeclarationsByAgendaId(Long agendaId);

    /**
     * 특정 주주(Juju)가 제출한 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param jujuNum 조회할 주주의 번호
     * @return 해당 주주가 제출한 신고 목록 DTO 리스트
     */
    List<DeclarationOfInterestDto> getDeclarationsByJujuNum(String jujuNum);

    /**
     * ID로 특정 이해관계자 신고를 삭제합니다.
     *
     * @param id 삭제할 신고의 ID
     */
    void deleteDeclaration(Long id);
}
