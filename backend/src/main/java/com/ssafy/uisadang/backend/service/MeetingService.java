package com.ssafy.uisadang.backend.service;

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
     * 총회 내용 수정
     */
    MeetingDto updateMeeting(MeetingDto dto);

    /**
     * 총회 삭제
     */
    void deleteMeeting(Long meetingId);

    /**
     * 가까운 시간 순으로 미래 총회 n개 조회 (ex: 10개)
     * @param count 조회할 개수
     */
    List<MeetingDto> getUpcomingMeetings(int count);
}
