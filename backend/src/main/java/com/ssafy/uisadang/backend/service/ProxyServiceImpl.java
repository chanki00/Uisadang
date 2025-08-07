package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Proxy;
import com.ssafy.uisadang.backend.dto.ProxyDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.ProxyRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ProxyServiceImpl implements ProxyService {

    private final ProxyRepository proxyRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    @Transactional
    public ProxyDto createProxy(ProxyDto dto, MultipartFile file) throws IOException {
        // 1. 연관 엔티티 조회
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("해당 총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new EntityNotFoundException("해당 회원을 찾을 수 없습니다. ID: " + dto.getMemberId()));

        // 2. 파일 저장 로직
        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename());
        String extension = StringUtils.getFilenameExtension(originalFileName);
        String storedFileName = UUID.randomUUID() + "." + extension;
        Path targetLocation = Paths.get(uploadDir).resolve(storedFileName);

        Files.createDirectories(targetLocation.getParent());
        Files.copy(file.getInputStream(), targetLocation);

        // 3. DTO -> Entity 변환 (서비스 계층에서 직접 처리)
        Proxy proxy = Proxy.builder()
                .meeting(meeting)
                .member(member)
                .jujuNum(dto.getJujuNum())
                .nationality(dto.getNationality())
                .notaryOffice(dto.getNotaryOffice())
                .delegatedStocks(dto.getDelegatedStocks())
                .proxyType(dto.getProxyType())
                .fileName(originalFileName)
                .filePath(targetLocation.toString())
                .build();
        // @PrePersist에 의해 status는 '대기', submittedAt은 현재 시간으로 자동 설정됨

        Proxy savedProxy = proxyRepository.save(proxy);
        return entityToDto(savedProxy);
    }

    @Override
    public ProxyDto getProxyById(Long proxyId) {
        Proxy proxy = proxyRepository.findById(proxyId)
                .orElseThrow(() -> new EntityNotFoundException("해당 위임장을 찾을 수 없습니다. ID: " + proxyId));
        return entityToDto(proxy);
    }

    @Override
    public List<ProxyDto> getProxiesByMeetingId(Long meetingId) {
        List<Proxy> proxies = proxyRepository.findByMeetingId(meetingId);
        return proxies.stream().map(this::entityToDto).collect(Collectors.toList());
    }

    @Override
    public List<ProxyDto> getProxiesByMemberId(Long memberId) {
        List<Proxy> proxies = proxyRepository.findByMemberId(memberId);
        return proxies.stream().map(this::entityToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ProxyDto updateProxyStatus(Long proxyId, ProxyStatus status, String rejectionReason) {
        Proxy proxy = proxyRepository.findById(proxyId)
                .orElseThrow(() -> new EntityNotFoundException("해당 위임장을 찾을 수 없습니다. ID: " + proxyId));

        proxy.setStatus(status);
        if (status == ProxyStatus.승인) {
            proxy.setApprovedAt(LocalDateTime.now());
            proxy.setRejectionReason(null);
        } else if (status == ProxyStatus.반려) {
            proxy.setApprovedAt(null);
            proxy.setRejectionReason(rejectionReason);
        }

        return entityToDto(proxy);
    }

    @Override
    @Transactional
    public void deleteProxy(Long proxyId) throws IOException {
        Proxy proxy = proxyRepository.findById(proxyId)
                .orElseThrow(() -> new EntityNotFoundException("해당 위임장을 찾을 수 없습니다. ID: " + proxyId));

        // 물리적 파일 삭제
        if (proxy.getFilePath() != null && !proxy.getFilePath().isEmpty()) {
            Path fileToDelete = Paths.get(proxy.getFilePath());
            Files.deleteIfExists(fileToDelete);
        }

        // DB에서 엔티티 삭제
        proxyRepository.delete(proxy);
    }

    // Entity -> DTO 변환을 위한 private 헬퍼 메소드
    private ProxyDto entityToDto(Proxy entity) {
        return ProxyDto.builder()
                .proxyId(entity.getId())
                .meetingId(entity.getMeeting() != null ? entity.getMeeting().getId() : null)
                .memberId(entity.getMember() != null ? entity.getMember().getId() : null)
                .jujuNum(entity.getJujuNum())
                .nationality(entity.getNationality())
                .notaryOffice(entity.getNotaryOffice())
                .delegatedStocks(entity.getDelegatedStocks())
                .proxyType(entity.getProxyType())
                .status(entity.getStatus())
                .rejectionReason(entity.getRejectionReason())
                .submittedAt(entity.getSubmittedAt())
                .approvedAt(entity.getApprovedAt())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .build();
    }
}
