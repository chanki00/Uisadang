package com.ssafy.uisadang.backend.service;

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
// import org.springframework.web.multipart.MultipartFile; // 더 이상 필요 없으므로 제거

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProposalServiceImpl implements ProposalService {

    private final ProposalRepository proposalRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    @Override
    @Transactional
    public ProposalDto createProposal(ProposalDto dto, Long proposerId) {
        // 1. 연관 엔티티 조회
        Member proposer = memberRepository.findById(proposerId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + proposerId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. DTO를 엔티티로 변환 (파일 정보는 DTO에 이미 담겨 있음)
        Proposal proposal = convertToEntity(dto, meeting, proposer);

        // 3. 물리적인 파일 처리 로직이 완전히 사라짐.

        // 4. 엔티티 저장
        Proposal savedProposal = proposalRepository.save(proposal);

        // 5. 저장된 엔티티를 DTO로 변환하여 반환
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
    public void deleteProposal(Long id, Long currentUserId) { // 1. 메소드 시그니처 변경
        // 2. 삭제할 제안을 DB에서 조회
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 제안을 찾을 수 없습니다. ID: " + id));

        // 3. (핵심) 현재 로그인한 사용자가 제안의 작성자인지 권한 확인
        if (!proposal.getProposer().getId().equals(currentUserId)) {
            // 작성자가 아니면 AccessDeniedException을 발생시켜 작업 중단
            throw new AccessDeniedException("이 제안을 삭제할 권한이 없습니다.");
        }

        // 4. 권한이 확인된 경우에만 삭제 로직 수행
        proposalRepository.delete(proposal);
    }

    // --- private 헬퍼 메서드 (변경 없음) ---

    private ProposalDto convertToDto(Proposal entity) {
        // proposer가 null일 수 있는 경우를 대비 (ON DELETE SET NULL 정책 등)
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
                .build();
    }

    private Proposal convertToEntity(ProposalDto dto, Meeting meeting, Member proposer) {
        return Proposal.builder()
                .meeting(meeting)
                .proposer(proposer)
                .jujuNum(dto.getJujuNum())
                .proposalTitle(dto.getProposalTitle())
                .proposalSummary(dto.getProposalSummary())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
