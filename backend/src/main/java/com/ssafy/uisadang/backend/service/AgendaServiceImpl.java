package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AgendaServiceImpl implements AgendaService {

    private final AgendaRepository agendaRepository;
    private final MeetingRepository meetingRepository;

    @Autowired
    public AgendaServiceImpl(AgendaRepository agendaRepository, MeetingRepository meetingRepository) {
        this.agendaRepository = agendaRepository;
        this.meetingRepository = meetingRepository;
    }

    /**
     * 안건 생성
     * @param dto 안건 DTO
     * @return 저장된 안건 DTO
     */
    @Override
    public AgendaDto createAgenda(AgendaDto dto) {
        Meeting meeting = null;

        // DTO에 meetingId가 있으면 해당 회의 조회, 없으면 null로 둠 (옵셔널 관계)
        if (dto.getMeetingId() != null) {
            meeting = meetingRepository.findById(dto.getMeetingId())
                    .orElseThrow(() -> new IllegalArgumentException("해당 ID의 총회를 찾을 수 없습니다: " + dto.getMeetingId()));
        }

        // Agenda 엔티티 빌더로 생성
        Agenda agenda = Agenda.builder()
                .meeting(meeting)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .type(dto.getType())
                .issuedStocks(dto.getIssuedStocks())
                .build();

        // DB에 저장
        Agenda saved = agendaRepository.save(agenda);

        // 저장된 엔티티를 DTO로 변환 후 반환
        return entityToDto(saved);
    }

    /**
     * ID로 안건 단건 조회
     * @param id 안건 ID
     * @return 조회된 안건 DTO
     */
    @Override
    public AgendaDto getAgenda(Long id) {
        Agenda agenda = agendaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("해당 ID의 안건을 찾을 수 없습니다: " + id));
        return entityToDto(agenda);
    }

    /**
     * 모든 안건 리스트 조회
     * @return 안건 DTO 리스트
     */
    @Override
    public List<AgendaDto> getAllAgendas() {
        List<Agenda> agendas = agendaRepository.findAll();
        return agendas.stream()
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    /**
     * 특정 총회(meetingId) 에 속한 안건 목록 조회
     * @param meetingId 총회 ID
     * @return 해당 총회의 안건 리스트 DTO
     */
    @Override
    public List<AgendaDto> getAgendasByMeetingId(Long meetingId) {
        List<Agenda> agendas = agendaRepository.findAll()
                .stream()
                .filter(a -> a.getMeeting() != null && meetingId.equals(a.getMeeting().getMeetingId()))
                .collect(Collectors.toList());

        return agendas.stream()
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    /**
     * 안건 업데이트
     * @param dto 수정할 안건 DTO
     * @return 수정된 안건 DTO
     */
    @Override
    public AgendaDto updateAgenda(AgendaDto dto) {
        // 기존 안건 조회
        Agenda agenda = agendaRepository.findById(dto.getId())
                .orElseThrow(() -> new IllegalArgumentException("해당 ID의 안건을 찾을 수 없습니다: " + dto.getId()));

        Meeting meeting = null;
        // 변경할 meetingId가 있다면 확인 및 조회
        if (dto.getMeetingId() != null) {
            meeting = meetingRepository.findById(dto.getMeetingId())
                    .orElseThrow(() -> new IllegalArgumentException("해당 ID의 총회를 찾을 수 없습니다: " + dto.getMeetingId()));
        }

        // 필드별 업데이트
        agenda.setMeeting(meeting);
        agenda.setTitle(dto.getTitle());
        agenda.setDescription(dto.getDescription());
        agenda.setType(dto.getType());
        agenda.setIssuedStocks(dto.getIssuedStocks());

        // 수정 내용 저장
        Agenda updated = agendaRepository.save(agenda);

        return entityToDto(updated);
    }

    /**
     * 안건 삭제
     * @param id 삭제할 안건 ID
     */
    @Override
    public void deleteAgenda(Long id) {
        if (!agendaRepository.existsById(id)) {
            throw new IllegalArgumentException("해당 ID의 안건을 찾을 수 없습니다: " + id);
        }
        agendaRepository.deleteById(id);
    }

    /**
     * 엔티티 -> DTO 변환 헬퍼 메서드
     * @param entity 변환할 Agenda 엔티티
     * @return 변환된 AgendaDto
     */
    private AgendaDto entityToDto(Agenda entity) {
        Long meetingId = entity.getMeeting() != null ? entity.getMeeting().getMeetingId() : null;

        return AgendaDto.builder()
                .id(entity.getId())
                .meetingId(meetingId)
                .title(entity.getTitle())
                .description(entity.getDescription())
                .type(entity.getType())
                .issuedStocks(entity.getIssuedStocks())
                .build();
    }
}
