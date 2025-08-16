package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.AdditionalDocumentDto;
import java.util.List;
import java.util.Optional;

public interface AdditionalDocumentService {

    /**
     * 새로운 추가 서류를 생성하고 저장합니다.
     *
     * @param additionalDocumentDto 생성할 서류의 정보를 담은 DTO
     * @return 생성된 서류의 정보를 담은 DTO
     */
    AdditionalDocumentDto createDocument(AdditionalDocumentDto additionalDocumentDto);

    /**
     * 특정 ID에 해당하는 추가 서류를 조회합니다.
     *
     * @param id 조회할 서류의 ID
     * @return 조회된 서류의 정보를 담은 Optional DTO (서류가 없으면 Optional.empty())
     */
    Optional<AdditionalDocumentDto> getDocumentById(Long id);

    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 추가 서류를 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 속하는 AdditionalDocumentDto 리스트
     */
    List<AdditionalDocumentDto> getDocumentsByMeetingId(Long meetingId);

    /**
     * 특정 회원(Member) ID가 업로드한 모든 추가 서류를 조회합니다.
     *
     * @param memberId 조회할 회원의 ID
     * @return 해당 회원이 업로드한 AdditionalDocumentDto 리스트
     */
    List<AdditionalDocumentDto> getDocumentsByMemberId(Long memberId);

    /**
     * 특정 총회(Meeting) ID와 회원(Member) ID에 해당하는 추가 서류를 조회합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @param memberId 조회할 회원의 ID
     * @return 해당 총회에 속하고 해당 회원이 업로드한 AdditionalDocumentDto 리스트
     */
    List<AdditionalDocumentDto> getDocumentsByMeetingIdAndMemberId(Long meetingId, Long memberId);

    /**
     * 특정 ID에 해당하는 추가 서류를 삭제합니다.
     *
     * @param id 삭제할 서류의 ID
     * @param currentUserId 현재 로그인한 사용자의 ID (권한 확인용)
     * @return 삭제 성공 여부 (true: 성공)
     * @throws jakarta.persistence.EntityNotFoundException 해당 ID의 서류를 찾을 수 없을 때
     * @throws org.springframework.security.access.AccessDeniedException 삭제 권한이 없을 때
     */
    void deleteDocument(Long id, Long currentUserId); // 반환 타입을 boolean에서 void로 변경하여 예외 발생 시 명확하게 전달
}
