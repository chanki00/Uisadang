package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.NotarizationStatus;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Notarization;
import com.ssafy.uisadang.backend.dto.NotarizationDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.NotarizationRepository;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotarizationServiceImpl implements NotarizationService {

    private final NotarizationRepository notarizationRepository;
    private final MeetingRepository meetingRepository; // Meeting 정보 조회를 위해 필요
    private final MemberRepository memberRepository;   // Member 정보 조회를 위해 필요

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    @Transactional
    public NotarizationDto createNotarization(NotarizationDto dto, MultipartFile file) throws IOException {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new EntityNotFoundException("해당 회원을 찾을 수 없습니다. ID: " + dto.getMemberId()));

        Meeting meeting = null;
        if (dto.getMeetingId() != null) {
            meeting = meetingRepository.findById(dto.getMeetingId())
                    .orElseThrow(() -> new EntityNotFoundException("해당 총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        }

        // 파일 저장 로직
        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename());
        String storedFileName = UUID.randomUUID().toString() + "_" + originalFileName;
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }
        Path filePath = uploadPath.resolve(storedFileName);
        Files.copy(file.getInputStream(), filePath);

        // DTO -> Entity 변환 및 저장
        Notarization notarization = Notarization.builder()
                .meeting(meeting)
                .member(member)
                .delegatorName(dto.getDelegatorName())
                .shareholderNumber(dto.getShareholderNumber())
                .nationality(dto.getNationality())
                .notaryOffice(dto.getNotaryOffice())
                .delegatedSharesCount(dto.getDelegatedSharesCount())
                .fileName(originalFileName)
                .filePath(filePath.toString())
                .status(NotarizationStatus.제출)
                .build();

        Notarization savedNotarization = notarizationRepository.save(notarization);
        return entityToDto(savedNotarization);
    }

    @Override
    public NotarizationDto getNotarizationById(Long notarizationId) {
        Notarization notarization = notarizationRepository.findById(notarizationId)
                .orElseThrow(() -> new EntityNotFoundException("공증위임장을 찾을 수 없습니다. ID: " + notarizationId));
        return entityToDto(notarization);
    }

    @Override
    public List<NotarizationDto> getNotarizationsByMeetingId(Long meetingId) {
        return notarizationRepository.findByMeetingId(meetingId).stream()
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public NotarizationDto approveNotarization(Long notarizationId) {
        Notarization notarization = notarizationRepository.findById(notarizationId)
                .orElseThrow(() -> new EntityNotFoundException("공증위임장을 찾을 수 없습니다. ID: " + notarizationId));

        notarization.setStatus(NotarizationStatus.승인);
        notarization.setApprovedAt(LocalDateTime.now());
        notarization.setRejectionReason(null);

        return entityToDto(notarization);
    }

    @Override
    @Transactional
    public NotarizationDto rejectNotarization(Long notarizationId, String reason) {
        Notarization notarization = notarizationRepository.findById(notarizationId)
                .orElseThrow(() -> new EntityNotFoundException("공증위임장을 찾을 수 없습니다. ID: " + notarizationId));

        notarization.setStatus(NotarizationStatus.반려);
        notarization.setRejectionReason(reason);
        notarization.setApprovedAt(null);

        return entityToDto(notarization);
    }

    @Override
    @Transactional
    public void deleteNotarization(Long notarizationId) throws IOException {
        Notarization notarization = notarizationRepository.findById(notarizationId)
                .orElseThrow(() -> new EntityNotFoundException("공증위임장을 찾을 수 없습니다. ID: " + notarizationId));

        // 물리적 파일 삭제
        Path filePath = Paths.get(notarization.getFilePath());
        Files.deleteIfExists(filePath);

        // 데이터베이스에서 엔티티 삭제
        notarizationRepository.delete(notarization);
    }

    @Override
    public Resource downloadFile(Long notarizationId) throws MalformedURLException {
        Notarization notarization = notarizationRepository.findById(notarizationId)
                .orElseThrow(() -> new EntityNotFoundException("공증위임장을 찾을 수 없습니다. ID: " + notarizationId));

        Path filePath = Paths.get(notarization.getFilePath()).normalize();
        Resource resource = new UrlResource(filePath.toUri());

        if (resource.exists()) {
            return resource;
        } else {
            throw new RuntimeException("파일을 찾을 수 없습니다: " + notarization.getFileName());
        }
    }

    // Entity -> DTO 변환을 위한 헬퍼 메소드
    private NotarizationDto entityToDto(Notarization entity) {
        return NotarizationDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting() != null ? entity.getMeeting().getId() : null)
                .memberId(entity.getMember().getId())
                .delegatorName(entity.getDelegatorName())
                .shareholderNumber(entity.getShareholderNumber())
                .nationality(entity.getNationality())
                .notaryOffice(entity.getNotaryOffice())
                .delegatedSharesCount(entity.getDelegatedSharesCount())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                // 다운로드 URL은 컨트롤러에서 생성하는 것이 일반적이지만, 편의상 여기서 null로 처리
                .downloadUrl(null)
                .status(entity.getStatus())
                .approvedAt(entity.getApprovedAt())
                .rejectionReason(entity.getRejectionReason())
                .build();
    }
}
