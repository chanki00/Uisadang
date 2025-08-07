package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.JujuListFileDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 주주명부 파일 관련 비즈니스 로직을 처리하는 서비스 인터페이스
 */
public interface JujuListFileService { // 클래스명을 JujuListFileService로 수정하여 일관성 유지

    /**
     * 새로운 주주명부 파일을 업로드하고 정보를 DB에 저장합니다.
     *
     * @param dto 파일 관련 메타 데이터가 담긴 DTO
     * @param submitterId 파일을 제출한 사용자의 ID (JWT 등에서 추출)
     * @param file 업로드할 주주명부 파일
     * @return 생성된 파일 정보 (ID 및 파일 경로 포함)
     */
    JujuListFileDto createJujuListFile(JujuListFileDto dto, Long submitterId, MultipartFile file);

    /**
     * ID로 특정 주주명부 파일 정보를 조회합니다.
     *
     * @param id 조회할 파일 정보의 ID
     * @return 조회된 파일 정보 DTO
     */
    JujuListFileDto getJujuListFileById(Long id);

    /**
     * 특정 총회(Meeting)에 제출된 모든 주주명부 파일 목록을 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 제출된 파일 목록 DTO 리스트
     */
    List<JujuListFileDto> getJujuListFilesByMeetingId(Long meetingId);

    /**
     * (추가된 메서드)
     * 특정 제출자(Submitter)가 제출한 모든 주주명부 파일 목록을 조회합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return 해당 사용자가 제출한 파일 목록 DTO 리스트
     */
    List<JujuListFileDto> getJujuListFilesBySubmitterId(Long submitterId);

    /**
     * ID로 특정 주주명부 파일 정보와 실제 파일을 삭제합니다.
     *
     * @param id 삭제할 파일 정보의 ID
     */
    void deleteJujuListFile(Long id);
}
