package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.SplitVote;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.SplitVoteRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor // final 필드에 대한 생성자 자동 주입 (Lombok)
public class SplitVoteServiceImpl implements SplitVoteService {

    private final SplitVoteRepository splitVoteRepository;
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;

    @Override
    @Transactional // 데이터 변경이 있으므로 트랜잭션 처리
    public SplitVoteDto createSplitVote(SplitVoteDto dto) {
        // DTO의 ID를 사용해 실제 엔티티를 조회
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Agenda agenda = agendaRepository.findById(dto.getAgendaId())
                .orElseThrow(() -> new EntityNotFoundException("안건을 찾을 수 없습니다. ID: " + dto.getAgendaId()));

        SplitVote splitVote = convertToEntity(dto, meeting, agenda);
        SplitVote savedSplitVote = splitVoteRepository.save(splitVote);

        return convertToDto(savedSplitVote);
    }

    @Override
    @Transactional(readOnly = true) // 데이터 변경이 없는 조회 전용 트랜잭션 (성능 최적화)
    public SplitVoteDto getSplitVoteById(Long id) {
        SplitVote splitVote = splitVoteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("신청을 찾을 수 없습니다. ID: " + id));
        return convertToDto(splitVote);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteDto> getSplitVotesByMeetingId(Long meetingId) {
        List<SplitVote> splitVotes = splitVoteRepository.findByMeetingId(meetingId);
        return splitVotes.stream()
                .map(this::convertToDto) // 각 엔티티를 DTO로 변환
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SplitVoteDto updateSplitVoteStatus(Long id, String statusStr, String rejectionReason) {
        SplitVote splitVote = splitVoteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("신청을 찾을 수 없습니다. ID: " + id));

        // 문자열로 받은 status를 Enum으로 변환
        SplitVoteStatus newStatus = SplitVoteStatus.valueOf(statusStr);

        splitVote.setStatus(newStatus);
        if (newStatus == SplitVoteStatus.승인) {
            splitVote.setApprovedAt(LocalDateTime.now());
            splitVote.setRejectionReason(null); // 반려 사유는 초기화
        } else if (newStatus == SplitVoteStatus.반려) {
            splitVote.setRejectionReason(rejectionReason);
            splitVote.setApprovedAt(null); // 승인 일시는 초기화
        }

        // save를 호출하지 않아도 @Transactional에 의해 메서드 종료 시 변경 감지(Dirty Checking) 및 자동 UPDATE
        // return convertToDto(splitVoteRepository.save(splitVote)); // 명시적으로 save 호출도 가능

        return convertToDto(splitVote);
    }

    @Override
    @Transactional
    public void deleteSplitVote(Long id) {
        if (!splitVoteRepository.existsById(id)) {
            throw new EntityNotFoundException("삭제할 신청을 찾을 수 없습니다. ID: " + id);
        }
        splitVoteRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteDto> getSplitVotesByAgendaId(Long agendaId) {
        List<SplitVote> splitVotes = splitVoteRepository.findByAgendaId(agendaId);
        return splitVotes.stream()
                .map(this::convertToDto) // 엔티티 리스트를 DTO 리스트로 변환
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteDto> getSplitVotesByJujuNum(String jujuNum) {
        List<SplitVote> splitVotes = splitVoteRepository.findByJujuNum(jujuNum);
        return splitVotes.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }


    @Override
    @Transactional(readOnly = true)
    public SplitVoteDto getSplitVoteByMeetingAndJuju(Long meetingId, String jujuNum) {
        return splitVoteRepository.findByMeetingIdAndJujuNum(meetingId, jujuNum)
                .map(this::convertToDto) // Optional<SplitVote> -> Optional<SplitVoteDto>
                .orElseThrow(() -> new EntityNotFoundException(
                        "해당 총회(ID:" + meetingId + ")에 주주(번호:" + jujuNum + ")의 신청이 존재하지 않습니다."
                ));
    }

    // --- private 헬퍼 메서드 (엔티티 <-> DTO 변환) ---

// --- private 헬퍼 메서드 (엔티티 <-> DTO 변환) ---

    /**
     * SplitVote 엔티티를 SplitVoteDto로 변환합니다.
     */
    private SplitVoteDto convertToDto(SplitVote entity) {
        return SplitVoteDto.builder()
                .id(entity.getId())
                .agendaId(entity.getAgenda().getId())
                .meetingId(entity.getMeeting().getId())
                .jujuNum(entity.getJujuNum())
                .requestedAt(entity.getRequestedAt())
                .stocks(entity.getStocks())
                .status(entity.getStatus())
                .rejectionReason(entity.getRejectionReason())
                .approvedAt(entity.getApprovedAt())
                .fileName(entity.getFileName())   // --- 추가된 필드
                .filePath(entity.getFilePath())   // --- 추가된 필드
                .build();
    }

    /**
     * SplitVoteDto를 SplitVote 엔티티로 변환합니다.
     */
    private SplitVote convertToEntity(SplitVoteDto dto, Meeting meeting, Agenda agenda) {
        return SplitVote.builder()
                .meeting(meeting)
                .agenda(agenda)
                .jujuNum(dto.getJujuNum())
                .requestedAt(dto.getRequestedAt() != null ? dto.getRequestedAt() : LocalDateTime.now())
                .stocks(dto.getStocks())
                .status(dto.getStatus()) // DTO에 설정된 기본값 사용
                .fileName(dto.getFileName())   // --- 추가된 필드
                .filePath(dto.getFilePath())   // --- 추가된 필드
                .build();
    }

}
