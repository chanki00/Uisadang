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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
// import com.ssafy.uisadang.backend.util.FileUtil; // 파일 처리 유틸리티가 있다면 주입

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProposalServiceImpl implements ProposalService {

    private final ProposalRepository proposalRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository; // MemberRepository 의존성 추가
    // private final FileUtil fileUtil; // 파일 처리를 위한 유틸 클래스 (가정)

    @Override
    @Transactional
    public ProposalDto createProposal(ProposalDto dto, Long proposerId, MultipartFile file) {
        // 1. 연관 엔티티 조회 (제안자 정보 포함)
        Member proposer = memberRepository.findById(proposerId)
                .orElseThrow(() -> new EntityNotFoundException("사용자를 찾을 수 없습니다. ID: " + proposerId));
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. DTO를 엔티티로 변환
        Proposal proposal = convertToEntity(dto, meeting, proposer);

        // 3. 파일 처리 로직 (파일이 존재할 경우)
        if (file != null && !file.isEmpty()) {
            // String originalFileName = file.getOriginalFilename();
            // String storedFilePath = fileUtil.upload(file, "proposal-files"); // 예시: 파일 저장 및 경로 반환
            // proposal.setFileName(originalFileName);
            // proposal.setFilePath(storedFilePath);
            proposal.setFileName(dto.getFileName());
            proposal.setFilePath(dto.getFilePath());
        }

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
        List<Proposal> proposals = proposalRepository.findByMeetingId(meetingId);
        return proposals.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // --- 인터페이스에 추가된 메소드 구현 ---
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
    public void deleteProposal(Long id) {
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 제안을 찾을 수 없습니다. ID: " + id));

        // 실제 파일 삭제 로직은 파일 서비스에 위임하는 것이 좋습니다.
        // if (proposal.getFilePath() != null && !proposal.getFilePath().isEmpty()) {
        //     fileUtil.delete(proposal.getFilePath());
        // }

        proposalRepository.deleteById(id);
    }

    // --- private 헬퍼 메서드 (수정됨) ---

    private ProposalDto convertToDto(Proposal entity) {
        return ProposalDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .proposerId(entity.getProposer().getId()) // proposerId 추가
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
                .proposer(proposer) // proposer 추가
                .jujuNum(dto.getJujuNum())
                .proposalTitle(dto.getProposalTitle())
                .proposalSummary(dto.getProposalSummary())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
