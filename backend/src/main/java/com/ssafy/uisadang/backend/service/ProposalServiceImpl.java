package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Proposal;
import com.ssafy.uisadang.backend.dto.ProposalDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.ProposalRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProposalServiceImpl implements ProposalService {

    private final ProposalRepository proposalRepository;
    private final MeetingRepository meetingRepository;

    // 파일을 업로드할 디렉토리 경로 (application.properties 등에서 관리하는 것이 좋음)
    private final String uploadDir = "uploads/proposals/";

    // application.properties 등에서 설정값을 주입받는 것이 좋습니다.
    // 예: @Value("${file.upload-root}")
    private final String uploadRoot = "/home/ubuntu";  // Nginx alias 등에서 사용하는 루트 경로

    // 예: @Value("${file.upload-dir.proposal}")
    private final String proposalUploadDir = "/uploads/proposal"; // 제안서 파일을 저장할 상대 경로


    @Override
    @Transactional
    public ProposalDto createProposal(ProposalDto dto, MultipartFile file) throws IOException {
        // 1. 파일 처리 로직
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("제안서 파일은 필수입니다.");
        }

        // 저장할 전체 디렉토리 경로 생성
        File directory = new File(uploadRoot + proposalUploadDir);
        if (!directory.exists()) {
            directory.mkdirs(); // 디렉토리가 없으면 생성 (중간 경로 포함)
        }

        // 중복을 피하기 위해 고유한 파일명 생성
        String uniqueFileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();

        // 파일을 저장할 전체 경로 생성
        String fullPath = directory.getAbsolutePath() + File.separator + uniqueFileName;

        // 파일 저장
        file.transferTo(new File(fullPath));

        // DTO에 파일 정보 설정
        dto.setFileName(file.getOriginalFilename()); // 원본 파일명 저장
        // 데이터베이스에는 전체 경로가 아닌, 루트를 제외한 상대 경로를 저장하는 것이 일반적입니다.
        dto.setFilePath(proposalUploadDir + "/" + uniqueFileName);

        // 2. DTO를 엔티티로 변환
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        Proposal proposal = convertToEntity(dto, meeting);
        Proposal savedProposal = proposalRepository.save(proposal);

        // 3. 저장된 엔티티를 다시 DTO로 변환하여 반환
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

    @Override
    @Transactional
    public void deleteProposal(Long id) {
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("삭제할 제안을 찾을 수 없습니다. ID: " + id));

        // (선택) 파일 시스템에 저장된 실제 파일도 삭제하는 로직
        try {
            if (proposal.getFilePath() != null) {
                Files.deleteIfExists(Paths.get(proposal.getFilePath()));
            }
        } catch (IOException e) {
            // 로그를 남기고 계속 진행하거나, 예외를 다시 던질 수 있음
            System.err.println("파일 삭제 실패: " + proposal.getFilePath());
        }

        proposalRepository.deleteById(id);
    }

    // --- Private Helper Methods for Conversion ---

    private ProposalDto convertToDto(Proposal entity) {
        return ProposalDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .jujuNum(entity.getJujuNum())
                .proposalTitle(entity.getProposalTitle())
                .proposalSummary(entity.getProposalSummary())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }

    private Proposal convertToEntity(ProposalDto dto, Meeting meeting) {
        return Proposal.builder()
                .meeting(meeting)
                .jujuNum(dto.getJujuNum())
                .proposalTitle(dto.getProposalTitle())
                .proposalSummary(dto.getProposalSummary())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .build();
    }
}
