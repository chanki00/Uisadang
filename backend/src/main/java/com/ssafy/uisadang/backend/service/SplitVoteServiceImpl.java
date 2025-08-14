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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationAdapter;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
// [수정] MultipartFile import 제거
// import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SplitVoteServiceImpl implements SplitVoteService {

    private final SplitVoteRepository splitVoteRepository;
    private final MeetingRepository meetingRepository;
    private final AgendaRepository agendaRepository;
    private final MemberRepository memberRepository;
    private final FileService fileService;

    @Override
    @Transactional

    public SplitVoteDto createSplitVote(SplitVoteDto dto, Long requesterId) {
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

        // 3. 파일 처리 로직 전체를 제거합니다.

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
    public SplitVoteDto updateSplitVoteStatus(Long id, SplitVoteStatus status, String rejectionReason, Long currentUserId) {
        SplitVote splitVote = splitVoteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("신청을 찾을 수 없습니다. ID: " + id));

        // [핵심] 현재 로그인한 사용자가 신청의 작성자인지 권한 확인
        if (!splitVote.getRequester().getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 신청의 상태를 변경할 권한이 없습니다.");
        }

        splitVote.setStatus(status);
        if (status == SplitVoteStatus.승인) {
            splitVote.setApprovedAt(LocalDateTime.now());
            splitVote.setRejectionReason(null);
        } else if (status == SplitVoteStatus.반려) {
            splitVote.setRejectionReason(rejectionReason);
            splitVote.setApprovedAt(null);
        }

        return convertToDto(splitVote);
    }

    @Override
    @Transactional
    public void deleteSplitVote(Long id, Long currentUserId) {
        // 1. 엔티티 조회 및 권한 확인
        SplitVote splitVote = splitVoteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 신청을 찾을 수 없습니다. ID: " + id));

        // 2. 현재 로그인한 사용자가 신청의 작성자인지 권한 확인
        if (!splitVote.getRequester().getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 신청을 삭제할 권한이 없습니다.");
        }

        // 3. DB에서 엔티티가 삭제되기 전에 파일 경로(S3에 저장된 파일명)를 미리 가져옵니다.
        String storedFileName = splitVote.getFilePath();

        // 4. 데이터베이스에서 SplitVote 엔티티를 삭제합니다.
        splitVoteRepository.delete(splitVote);

        // 5. 파일 경로가 존재할 경우, DB 트랜잭션이 성공적으로 커밋된 후에 S3 파일 삭제를 실행합니다.
        //    - 이렇게 하면 DB 삭제가 실패했을 때 파일만 삭제되는 데이터 불일치 상황을 방지할 수 있습니다.
        if (StringUtils.hasText(storedFileName)) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronizationAdapter() {
                @Override
                public void afterCommit() {
                    // FileService를 통해 S3에 저장된 실제 파일을 삭제합니다.
                    fileService.deleteFile(storedFileName);
                }
            });
        }
    }

    // --- private 헬퍼 메서드 (원본 유지) ---

    private SplitVoteDto convertToDto(SplitVote entity) {
        return SplitVoteDto.builder()
                .id(entity.getId())
                .agendaId(entity.getAgenda().getId())
                .meetingId(entity.getMeeting().getId())
                .requesterId(entity.getRequester().getId())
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
                .requester(requester)
                .jujuNum(dto.getJujuNum())
                .stocks(dto.getStocks())
                .status(dto.getStatus())
                .fileName(dto.getFileName()) // DTO의 값을 그대로 사용 (클라이언트에서 null로 오면 null로 저장됨)
                .filePath(dto.getFilePath()) // DTO의 값을 그대로 사용 (클라이언트에서 null로 오면 null로 저장됨)
                .build();
    }
}
