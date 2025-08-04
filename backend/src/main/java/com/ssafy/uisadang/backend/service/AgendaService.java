package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.AgendaDto;
import java.util.List;

public interface AgendaService {
    /**
     * 안건 생성
     */
    AgendaDto createAgenda(AgendaDto dto);

    /**
     * 안건 단건 조회
     */
    AgendaDto getAgenda(Long id);

    /**
     * 전체 안건 목록 조회
     */
    List<AgendaDto> getAllAgendas();

    /**
     * 특정 회의(meetingId) 안건 목록 조회
     */
    List<AgendaDto> getAgendasByMeetingId(Long meetingId);

    /**
     * 안건 내용 수정
     */
    AgendaDto updateAgenda(AgendaDto dto);

    /**
     * 안건 삭제
     */
    void deleteAgenda(Long id);
}
