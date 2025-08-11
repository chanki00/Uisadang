package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.RelatedDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 이해관계자 신고 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface RelatedService {

    /**
     * 새로운 이해관계자 신고를 생성합니다.
     *
     * @param dto 생성할 신고 데이터가 담긴 DTO
     * @param submitterId 신고를 제출한 사용자의 ID (JWT 등에서 추출)
     * @return 생성된 신고의 정보 (ID 포함)
     */
    RelatedDto createRelated(RelatedDto dto, Long submitterId);


    /**
     * ID로 특정 이해관계자 신고를 조회합니다.
     *
     * @param id 조회할 신고의 ID
     * @return 조회된 신고 데이터 DTO
     */
    RelatedDto getRelatedById(Long id);

    /**
     * 특정 총회(Meeting)에 접수된 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 접수된 신고 목록 DTO 리스트
     */
    List<RelatedDto> getRelatedByMeetingId(Long meetingId);

    /**
     * 특정 안건(Agenda)에 접수된 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param agendaId 조회할 안건의 ID
     * @return 해당 안건에 접수된 신고 목록 DTO 리스트
     */
    List<RelatedDto> getRelatedByAgendaId(Long agendaId);

    /**
     * 특정 주주 번호(JujuNum)가 포함된 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param jujuNum 조회할 주주의 번호
     * @return 해당 주주 번호가 포함된 신고 목록 DTO 리스트
     */
    List<RelatedDto> getRelatedByJujuNum(String jujuNum);

    /**
     * (추가된 메서드)
     * 특정 제출자(Submitter)가 제출한 모든 이해관계자 신고 목록을 조회합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return 해당 사용자가 제출한 신고 목록 DTO 리스트
     */
    List<RelatedDto> getRelatedBySubmitterId(Long submitterId);

    /**
     * ID로 특정 이해관계자 신고를 삭제합니다.
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 신고의 소유자인지 확인해야 합니다.
     *
     * @param id            삭제할 신고의 ID
     * @param currentUserId 삭제를 요청한 사용자의 ID (권한 확인용)
     */
    void deleteRelated(Long id, Long currentUserId);

}
