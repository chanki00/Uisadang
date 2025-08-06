package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.NotarizationDto;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface NotarizationService {

    /**
     * 공증위임장 등록 (파일 업로드 포함)
     *
     * @param dto  공증위임장 정보
     * @param file 첨부 파일
     * @return 생성된 공증위임장 정보
     */
    NotarizationDto createNotarization(NotarizationDto dto, MultipartFile file) throws IOException;

    /**
     * ID로 공증위임장 상세 정보 조회
     *
     * @param notarizationId 공증위임장 ID
     * @return 조회된 공증위임장 정보
     */
    NotarizationDto getNotarizationById(Long notarizationId);

    /**
     * 특정 총회에 등록된 모든 공증위임장 목록 조회
     *
     * @param meetingId 총회 ID
     * @return 공증위임장 목록
     */
    List<NotarizationDto> getNotarizationsByMeetingId(Long meetingId);

    /**
     * 공증위임장 승인 처리
     *
     * @param notarizationId 공증위임장 ID
     * @return 변경된 공증위임장 정보
     */
    NotarizationDto approveNotarization(Long notarizationId);

    /**
     * 공증위임장 반려 처리
     *
     * @param notarizationId 공증위임장 ID
     * @param reason         반려 사유
     * @return 변경된 공증위임장 정보
     */
    NotarizationDto rejectNotarization(Long notarizationId, String reason);

    /**
     * 공증위임장 삭제 (파일 삭제 포함)
     *
     * @param notarizationId 공증위임장 ID
     */
    void deleteNotarization(Long notarizationId) throws IOException;

    /**
     * 첨부파일 다운로드
     *
     * @param notarizationId 공증위임장 ID
     * @return 다운로드할 파일 리소스
     */
    Resource downloadFile(Long notarizationId) throws IOException;
}
