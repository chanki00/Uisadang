package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.SpeakingStatus;
import com.ssafy.uisadang.backend.dto.SpeakingRequestDto;
import java.util.List;

public interface SpeakingRequestService {

    /**
     * 사용자가 특정 회의에서 발언을 요청합니다.
     * @param meetingId 총회 ID
     * @param memberId  요청하는 회원 ID
     * @return 생성된 발언 요청 정보
     */
    SpeakingRequestDto createRequest(Long meetingId, Long memberId);

    /**
     * 특정 회의의 모든 발언 요청 목록을 조회합니다. (관리자용)
     * @param meetingId 총회 ID
     * @return 발언 요청 목록
     */
    List<SpeakingRequestDto> getAllRequestsByMeeting(Long meetingId);

    /**
     * 특정 발언 요청의 상태를 변경합니다. (관리자용)
     * @param requestId     발언 요청 ID
     * @param newStatus     변경할 새로운 상태
     * @param adminMemberId 작업을 수행하는 관리자 ID (권한 확인용)
     * @return 상태가 변경된 발언 요청 정보
     */
    SpeakingRequestDto updateStatus(Long requestId, SpeakingStatus newStatus, Long adminMemberId);

    /**
     * 사용자가 자신의 발언 요청을 취소합니다.
     * @param requestId 발언 요청 ID
     * @param memberId  요청을 취소하는 회원 ID (본인 확인용)
     */
    void deleteRequest(Long requestId, Long memberId);
}
