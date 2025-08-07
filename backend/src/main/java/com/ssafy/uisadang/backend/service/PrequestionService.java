package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.PrequestionDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 사전 질문 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface PrequestionService {

    /**
     * 새로운 사전 질문을 생성합니다.
     * 파일이 있는 경우 파일 업로드도 함께 처리합니다.
     *
     * @param dto 생성할 질문 데이터가 담긴 DTO
     * @param submitterId 질문을 제출한 사용자의 ID (JWT 등에서 추출)
     * @param file 함께 업로드된 첨부 파일 (선택 사항)
     * @return 생성된 사전 질문 정보 (ID 및 파일 경로 포함)
     */
    PrequestionDto createPrequestion(PrequestionDto dto, Long submitterId, MultipartFile file);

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
    List<PrequestionDto> getPquestionsByMeetingId(Long meetingId);

    /**
     * (추가된 메서드)
     * 특정 제출자(Submitter)가 제출한 모든 사전 질문 목록을 조회합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return 해당 사용자가 제출한 질문 목록 DTO 리스트
     */
    List<PrequestionDto> getPquestionsBySubmitterId(Long submitterId);

    /**
     * ID로 특정 사전 질문을 삭제합니다.
     *
     * @param id 삭제할 질문의 ID
     */
    void deletePrequestion(Long id);
}
