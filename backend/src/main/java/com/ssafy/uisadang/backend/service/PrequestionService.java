package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.PrequestionDto;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/**
 * 사전 질문 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface PrequestionService {

    /**
     * 새로운 사전 질문을 생성합니다. (파일 업로드 포함)
     *
     * @param dto 생성할 질문 데이터가 담긴 DTO
     * @param file 함께 업로드된 첨부 파일
     * @return 생성된 사전 질문 정보 (ID 및 파일 경로 포함)
     * @throws IOException 파일 처리 중 오류 발생 시
     */
    PrequestionDto createPrequestion(PrequestionDto dto, MultipartFile file) throws IOException;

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
     * ID로 특정 사전 질문을 삭제합니다.
     *
     * @param id 삭제할 질문의 ID
     */
    void deletePrequestion(Long id);
}
