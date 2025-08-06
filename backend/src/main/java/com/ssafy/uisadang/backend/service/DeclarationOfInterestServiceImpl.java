package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.DeclarationOfInterest;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.dto.DeclarationOfInterestDto;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.DeclarationOfInterestRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor // final 필드에 대한 생성자 자동 주입
public class DeclarationOfInterestServiceImpl implements DeclarationOfInterestService {

    private final DeclarationOfInterestRepository declarationRepository;
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;

    @Override
    @Transactional // 데이터 변경이 있으므로 트랜잭션 처리
    public DeclarationOfInterestDto createDeclaration(DeclarationOfInterestDto dto) {
        // 1. DTO의 ID를 사용하여 실제 부모 엔티티들을 조회합니다.
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Agenda agenda = agendaRepository.findById(dto.getAgendaId())
                .orElseThrow(() -> new EntityNotFoundException("안건을 찾을 수 없습니다. ID: " + dto.getAgendaId()));

        // 2. DTO를 엔티티로 변환합니다.
        DeclarationOfInterest declaration = convertToEntity(dto, meeting, agenda);

        // 3. 변환된 엔티티를 저장합니다.
        DeclarationOfInterest savedDeclaration = declarationRepository.save(declaration);

        // 4. 저장된 엔티티를 다시 DTO로 변환하여 반환합니다.
        return convertToDto(savedDeclaration);
    }

    @Override
    @Transactional(readOnly = true) // 데이터 변경이 없는 조회 전용 트랜잭션
    public DeclarationOfInterestDto getDeclarationById(Long id) {
        DeclarationOfInterest declaration = declarationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("이해관계자 신고를 찾을 수 없습니다. ID: " + id));
        return convertToDto(declaration);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DeclarationOfInterestDto> getDeclarationsByMeetingId(Long meetingId) {
        // DeclarationOfInterestRepository에 findByMeetingId 쿼리 메서드가 정의되어 있어야 합니다.
        List<DeclarationOfInterest> declarations = declarationRepository.findByMeetingId(meetingId);
        return declarations.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DeclarationOfInterestDto> getDeclarationsByAgendaId(Long agendaId) {
        // DeclarationOfInterestRepository에 findByAgendaId 쿼리 메서드가 정의되어 있어야 합니다.
        List<DeclarationOfInterest> declarations = declarationRepository.findByAgendaId(agendaId);
        return declarations.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DeclarationOfInterestDto> getDeclarationsByJujuNum(String jujuNum) {
        // DeclarationOfInterestRepository에 findByJujuNum 쿼리 메서드가 정의되어 있어야 합니다.
        List<DeclarationOfInterest> declarations = declarationRepository.findByJujuNum(jujuNum);
        return declarations.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteDeclaration(Long id) {
        if (!declarationRepository.existsById(id)) {
            throw new EntityNotFoundException("삭제할 신고를 찾을 수 없습니다. ID: " + id);
        }
        declarationRepository.deleteById(id);
    }

    // --- Private Helper Methods for Conversion ---

    /**
     * DeclarationOfInterest 엔티티를 DeclarationOfInterestDto로 변환합니다.
     * @param entity 변환할 엔티티 객체
     * @return 변환된 DTO 객체
     */
    private DeclarationOfInterestDto convertToDto(DeclarationOfInterest entity) {
        return DeclarationOfInterestDto.builder()
                .id(entity.getId())
                .agendaId(entity.getAgenda().getId())
                .meetingId(entity.getMeeting().getId())
                .jujuNum(entity.getJujuNum())
                .reason(entity.getReason())
                .fileName(entity.getFileName())
                .build();
    }

    /**
     * DeclarationOfInterestDto를 DeclarationOfInterest 엔티티로 변환합니다.
     * @param dto 변환할 DTO 객체
     * @param meeting 연관된 Meeting 엔티티
     * @param agenda 연관된 Agenda 엔티티
     * @return 변환된 엔티티 객체
     */
    private DeclarationOfInterest convertToEntity(DeclarationOfInterestDto dto, Meeting meeting, Agenda agenda) {
        return DeclarationOfInterest.builder()
                .agenda(agenda) // 미리 조회해둔 엔티티 객체를 설정
                .meeting(meeting) // 미리 조회해둔 엔티티 객체를 설정
                .jujuNum(dto.getJujuNum())
                .reason(dto.getReason())
                .fileName(dto.getFileName())
                .build();
    }
}
