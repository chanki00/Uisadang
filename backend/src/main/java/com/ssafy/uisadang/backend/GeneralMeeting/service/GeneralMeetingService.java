package com.ssafy.uisadang.backend.GeneralMeeting.service;

import com.ssafy.uisadang.backend.GeneralMeeting.dto.GeneralMeetingDTO;
import java.util.List;

public interface GeneralMeetingService {
    /**
     * 총회 생성
     */
    GeneralMeetingDTO createGeneralMeeting(GeneralMeetingDTO dto);

    /**
     * 총회 단건 조회
     */
    GeneralMeetingDTO getGeneralMeeting(Long generalMeetingId);

    /**
     * 전체 총회 목록 조회
     */
    List<GeneralMeetingDTO> getAllGeneralMeetings();

    /**
     * 총회 내용 수정
     */
    GeneralMeetingDTO updateGeneralMeeting(GeneralMeetingDTO dto);

    /**
     * 총회 삭제
     */
    void deleteGeneralMeeting(Long generalMeetingId);

    /**
     * 가까운 시간 순으로 미래 총회 n개 조회 (ex: 10개)
     * @param count 조회할 개수
     */
    List<GeneralMeetingDTO> getUpcomingGeneralMeetings(int count);
}
