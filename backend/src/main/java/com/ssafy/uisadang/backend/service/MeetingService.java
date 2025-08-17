package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import java.util.List;

public interface MeetingService {
    /**
     * 총회 생성
     */
    MeetingDto createMeeting(MeetingDto dto);

    /**
     * 총회 단건 조회
     */
    MeetingDto getMeeting(Long meetingId);

    /**
     * 전체 총회 목록 조회
     */
    List<MeetingDto> getAllMeetings();

    /**
     * 상태별 총회 목록 조회 (한글 파라미터 사용)
     * @param status 조회할 총회의 한글 상태 (예: 예정, 진행중, 완료)
     * @return 해당 상태의 총회 목록
     */
    List<MeetingDto> getMeetingsByStatus(MeetingStatus status);
    /**
     * 총회 내용 수정
     */
    MeetingDto updateMeeting(MeetingDto dto);

    /**
     * 총회 삭제
     */
    void deleteMeeting(Long meetingId);
    /**
     * 호스트 ID로 총회 목록 조회
     */
    List<MeetingDto> getMeetingsByHostId(Long hostId);

}
