package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.PrequestionStatus; // status enum 임포트
import com.ssafy.uisadang.backend.dto.PrequestionDto;

import java.util.List;

/**
 * 사전 질문 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface PrequestionService {

    /**
     * 새로운 사전 질문 정보를 DB에 저장합니다.
     *
     * @param dto         생성할 질문 정보(파일 경로, 원본명 포함)가 담긴 DTO
     * @param submitterId 질문을 제출한 사용자의 ID
     * @return 생성된 사전 질문 정보
     */
    PrequestionDto createPrequestion(PrequestionDto dto, Long submitterId);

    /**
     * ID로 특정 사전 질문을 조회합니다.
     *
     * @param id 조회할 질문의 ID
     * @return 조회된 질문 데이터 DTO
     */
    PrequestionDto getPrequestionById(Long id);

    /**
     * 특정 총회(Meeting)에 제출된 모든 사전 질문 목록을 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 제출된 질문 목록 DTO 리스트
     */
    List<PrequestionDto> getPrequestionsByMeetingId(Long meetingId); // 오타 수정: getPquestions -> getPrequestions

    /**
     * 특정 제출자(Submitter)가 제출한 모든 사전 질문 목록을 조회합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return 해당 사용자가 제출한 질문 목록 DTO 리스트
     */
    List<PrequestionDto> getPrequestionsBySubmitterId(Long submitterId);

    // --- 여기부터 추가된 메서드 ---
    /**
     * 사전 질문의 상태(승인/반려)를 업데이트합니다.
     * (관리자 권한이 필요합니다)
     *
     * @param prequestionId 상태를 변경할 사전 질문의 ID
     * @param status        새로운 상태 값 ('승인' 또는 '반려')
     * @param rejectReason  반려 시, 그 사유. 승인 시에는 null을 전달합니다.
     * @return              업데이트된 사전 질문 정보 DTO
     */
    PrequestionDto updatePrequestionStatus(Long prequestionId, PrequestionStatus status, String rejectReason);

    /**
     * ID로 특정 사전 질문을 삭제합니다.
     * 이 작업을 수행하기 전에, 현재 요청을 보낸 사용자가 질문의 소유자인지 확인해야 합니다.
     *
     * @param id            삭제할 질문의 ID
     * @param currentUserId 삭제를 요청한 사용자의 ID (권한 확인용)
     */
    void deletePrequestion(Long id, Long currentUserId);
}
