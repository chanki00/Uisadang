package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.SplitVote;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.SplitVoteRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
// import com.ssafy.uisadang.backend.util.FileUtil; // 파일 처리 유틸리티가 있다면 주입

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SplitVoteServiceImpl implements SplitVoteService {

    private final SplitVoteRepository splitVoteRepository;
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final MemberRepository memberRepository; // MemberRepository 의존성 추가
    // private final FileUtil fileUtil; // 파일 처리를 위한 유틸 클래스 (가정)

    @Override
    @Transactional
    public SplitVoteDto createSplitVote(SplitVoteDto dto, Long requesterId, MultipartFile file) {
        // 1. 연관 엔티티 조회
        Member requester = memberRepository.findById(requesterId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + requesterId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Agenda agenda = agendaRepository.findById(dto.getAgendaId())
                .orElseThrow(() -> new EntityNotFoundException("안건을 찾을 수 없습니다. ID: " + dto.getAgendaId()));

        // 2. DTO를 엔티티로 변환 (신청자 정보 포함)
        SplitVote splitVote = convertToEntity(dto, meeting, agenda, requester);
        splitVote.setRequestedAt(LocalDateTime.now()); // 신청 시각은 서버 시간 기준으로 설정

        // 3. 파일 처리 로직 (파일이 존재할 경우)
        if (file != null && !file.isEmpty()) {
            // String originalFileName = file.getOriginalFilename();
            // String storedFilePath = fileUtil.upload(file, "split-vote-files"); // 예시: 파일 저장 및 경로 반환
            // splitVote.setFileName(originalFileName);
            // splitVote.setFilePath(storedFilePath);
            splitVote.setFileName(dto.getFileName());
            splitVote.setFilePath(dto.getFilePath());
        }

        // 4. 엔티티 저장
        SplitVote savedSplitVote = splitVoteRepository.save(splitVote);

        // 5. 저장된 엔티티를 DTO로 변환하여 반환
        return convertToDto(savedSplitVote);
    }

    @Override
    @Transactional(readOnly = true)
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
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteDto> getSplitVotesByAgendaId(Long agendaId) {
        List<SplitVote> splitVotes = splitVoteRepository.findByAgendaId(agendaId);
        return splitVotes.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // --- 인터페이스에 추가된 메소드 구현 ---
    @Override
    @Transactional(readOnly = true)
    public List<SplitVoteDto> getSplitVotesByRequesterId(Long requesterId) {
        List<SplitVote> splitVotes = splitVoteRepository.findByRequesterId(requesterId);
        return splitVotes.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SplitVoteDto updateSplitVoteStatus(Long id, SplitVoteStatus status, String rejectionReason) {
        SplitVote splitVote = splitVoteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("신청을 찾을 수 없습니다. ID: " + id));

        splitVote.setStatus(status);
        if (status == SplitVoteStatus.승인) {
            splitVote.setApprovedAt(LocalDateTime.now());
            splitVote.setRejectionReason(null); // 반려 사유는 초기화
        } else if (status == SplitVoteStatus.반려) {
            splitVote.setRejectionReason(rejectionReason);
            splitVote.setApprovedAt(null); // 승인 일시는 초기화
        }

        return convertToDto(splitVote); // 변경 감지에 의해 자동 업데이트됨
    }

    @Override
    @Transactional
    public void deleteSplitVote(Long id) {
        if (!splitVoteRepository.existsById(id)) {
            throw new EntityNotFoundException("삭제할 신청을 찾을 수 없습니다. ID: " + id);
        }
        splitVoteRepository.deleteById(id);
    }

    // --- private 헬퍼 메서드 (수정됨) ---

    private SplitVoteDto convertToDto(SplitVote entity) {
        return SplitVoteDto.builder()
                .id(entity.getId())
                .agendaId(entity.getAgenda().getId())
                .meetingId(entity.getMeeting().getId())
                .requesterId(entity.getRequester().getId()) // requesterId 추가
                .jujuNum(entity.getJujuNum())
                .stocks(entity.getStocks())
                .status(entity.getStatus())
                .rejectionReason(entity.getRejectionReason())
                .requestedAt(entity.getRequestedAt())
                .approvedAt(entity.getApprovedAt())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }

    private SplitVote convertToEntity(SplitVoteDto dto, Meeting meeting, Agenda agenda, Member requester) {
        return SplitVote.builder()
                .meeting(meeting)
                .agenda(agenda)
                .requester(requester) // requester 추가
                .jujuNum(dto.getJujuNum())
                .stocks(dto.getStocks())
                .status(dto.getStatus())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
