package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.ProposalStatus; // Enum 임포트 추가
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Proposal;
import com.ssafy.uisadang.backend.dto.ProposalDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.ProposalRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationAdapter;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProposalServiceImpl implements ProposalService {

    private final ProposalRepository proposalRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;
    private final FileService fileService;

    @Override
    @Transactional
    public ProposalDto createProposal(ProposalDto dto, Long proposerId) {
        Member proposer = memberRepository.findById(proposerId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + proposerId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        Proposal proposal = convertToEntity(dto, meeting, proposer);
        Proposal savedProposal = proposalRepository.save(proposal);

        return convertToDto(savedProposal);
    }

    @Override
    @Transactional(readOnly = true)
    public ProposalDto getProposalById(Long id) {
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("주주 제안을 찾을 수 없습니다. ID: " + id));
        return convertToDto(proposal);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProposalDto> getProposalsByMeetingId(Long meetingId) {
        if (!meetingRepository.existsById(meetingId)) {
            throw new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + meetingId);
        }
        List<Proposal> proposals = proposalRepository.findByMeetingId(meetingId);
        return proposals.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProposalDto> getProposalsByProposerId(Long proposerId) {
        List<Proposal> proposals = proposalRepository.findByProposerId(proposerId);
        return proposals.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ProposalDto updateProposalStatus(Long proposalId, ProposalStatus status, String rejectReason) {
        // 1. 상태를 변경할 제안을 조회합니다.
        Proposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new EntityNotFoundException("주주 제안을 찾을 수 없습니다. ID: " + proposalId));

        // 2. 제안의 상태를 업데이트합니다.
        proposal.setStatus(status);

        // 3. 상태가 '반려'인 경우에만 반려 사유를 저장하고, 그 외에는 null로 초기화하여 데이터 일관성을 유지합니다.
        if (status == ProposalStatus.반려) {
            proposal.setRejectReason(rejectReason);
        } else {
            proposal.setRejectReason(null);
        }

        // @Transactional에 의해 변경 감지(Dirty Checking)가 동작하므로, 별도의 save 호출은 필요 없습니다.

        // 4. 업데이트된 정보를 DTO로 변환하여 반환합니다.
        return convertToDto(proposal);
    }

    @Override
    @Transactional
    public void deleteProposal(Long id, Long currentUserId) {
        // 1. 엔티티 조회
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 제안을 찾을 수 없습니다. ID: " + id));

        // 2. 권한 확인: 현재 로그인한 사용자가 제안의 작성자인지 확인
        if (!proposal.getProposer().getId().equals(currentUserId)) {
            throw new AccessDeniedException("이 제안을 삭제할 권한이 없습니다.");
        }

        // 3. DB 엔티티가 삭제되기 전에 파일 경로(S3에 저장된 파일명)를 미리 가져옵니다.
        // ※ Proposal 엔티티에 파일 경로가 저장된 필드의 getter 메소드명을 확인 후 맞춰주세요. (예: getFilePath())
        String storedFileName = proposal.getFilePath();

        // 4. 데이터베이스에서 Proposal 엔티티를 삭제합니다.
        proposalRepository.delete(proposal);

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


    private ProposalDto convertToDto(Proposal entity) {
        Long proposerId = (entity.getProposer() != null) ? entity.getProposer().getId() : null;

        return ProposalDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .proposerId(proposerId)
                .jujuNum(entity.getJujuNum())
                .proposalTitle(entity.getProposalTitle())
                .proposalSummary(entity.getProposalSummary())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .status(entity.getStatus())
                .rejectReason(entity.getRejectReason())
                .build();
    }

    private Proposal convertToEntity(ProposalDto dto, Meeting meeting, Member proposer) {
        Proposal proposal = Proposal.builder()
                .meeting(meeting)
                .proposer(proposer)
                .jujuNum(dto.getJujuNum())
                .proposalTitle(dto.getProposalTitle())
                .proposalSummary(dto.getProposalSummary())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();

        // createProposal 시에는 dto.getStatus()가 null이므로 엔티티의 기본값('대기')이 사용됨
        if (dto.getStatus() != null) {
            proposal.setStatus(dto.getStatus());
        }

        return proposal;
    }
}
