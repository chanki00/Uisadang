package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.ElectronicProxy;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.constants.ApprovalStatus; // 올바른 enum 클래스 import
import com.ssafy.uisadang.backend.dto.ElectronicProxyDto;
import com.ssafy.uisadang.backend.repository.ElectronicProxyRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@Transactional
@RequiredArgsConstructor
public class ElectronicProxyServiceImpl implements ElectronicProxyService {

    private final ElectronicProxyRepository electronicProxyRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    @Override
    public ElectronicProxyDto createProxy(ElectronicProxyDto dto) {
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 총회입니다. ID: " + dto.getMeetingId()));

        Member delegate = memberRepository.findById(dto.getDelegateId())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 위임 대상자입니다. ID: " + dto.getDelegateId()));

        electronicProxyRepository.findByMeetingIdAndJujuNum(dto.getMeetingId(), dto.getJujuNum())
                .ifPresent(existingProxy -> {
                    throw new IllegalStateException("이미 해당 총회에 전자위임장을 제출했습니다.");
                });

        ElectronicProxy proxy = dtoToEntity(dto, meeting, delegate);
        proxy.setSubmittedAt(LocalDateTime.now());
        proxy.setStatus(ApprovalStatus.valueOf("대기")); // 엔티티에는 한글 String으로 저장

        ElectronicProxy savedProxy = electronicProxyRepository.save(proxy);
        return entityToDto(savedProxy);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<ElectronicProxyDto> getProxyById(Long proxyId) {
        return electronicProxyRepository.findById(proxyId).map(this::entityToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ElectronicProxyDto> getProxiesByMeetingId(Long meetingId) {
        if (!meetingRepository.existsById(meetingId)) {
            throw new IllegalArgumentException("존재하지 않는 총회입니다. ID: " + meetingId);
        }
        return electronicProxyRepository.findByMeetingId(meetingId).stream()
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ElectronicProxyDto> getProxiesByDelegateId(Long delegateId) {
        // 1. 위임 대상자(Member)의 존재 여부를 먼저 확인합니다.
        if (!memberRepository.existsById(delegateId)) {
            throw new IllegalArgumentException("존재하지 않는 위임 대상자입니다. ID: " + delegateId);
        }

        // 2. Repository를 통해 데이터베이스에서 전자위임장 목록을 조회합니다.
        return electronicProxyRepository.findByDelegateId(delegateId)
                .stream()
                // 3. 조회된 엔티티 목록을 DTO 목록으로 변환합니다.
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public ElectronicProxyDto updateProxyStatus(Long proxyId, String status, String rejectionReason) {
        ElectronicProxy proxy = electronicProxyRepository.findById(proxyId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 전자위임장입니다. ID: " + proxyId));

        if (!"승인".equals(status) && !"반려".equals(status)) {
            throw new IllegalArgumentException("유효하지 않은 상태 값입니다: " + status);
        }

        proxy.setStatus(ApprovalStatus.valueOf(status));
        if ("승인".equals(status)) {
            proxy.setApprovedAt(LocalDateTime.now());
            proxy.setRejectionReason(null);
        } else {
            proxy.setApprovedAt(null);
            proxy.setRejectionReason(rejectionReason);
        }

        ElectronicProxy updatedProxy = electronicProxyRepository.save(proxy);
        return entityToDto(updatedProxy);
    }

    @Override
    public void deleteProxy(Long proxyId) {
        if (!electronicProxyRepository.existsById(proxyId)) {
            throw new IllegalArgumentException("존재하지 않는 전자위임장입니다. ID: " + proxyId);
        }
        electronicProxyRepository.deleteById(proxyId);
    }

    // --- DTO <-> Entity 변환 헬퍼 메서드 (수정됨) ---

    private ElectronicProxyDto entityToDto(ElectronicProxy entity) {
        return ElectronicProxyDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .delegateId(entity.getDelegate().getId())
                .jujuNum(entity.getJujuNum())
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .submittedAt(entity.getSubmittedAt())
                .status(ApprovalStatus.valueOf(String.valueOf(entity.getStatus())))
                .approvedAt(entity.getApprovedAt())
                .rejectionReason(entity.getRejectionReason())
                .ownedStocks(entity.getOwnedStocks())
                .delegatedStocks(entity.getDelegatedStocks())
                .build();
    }

    private ElectronicProxy dtoToEntity(ElectronicProxyDto dto, Meeting meeting, Member delegate) {
        return ElectronicProxy.builder()
                .id(dto.getId())
                .meeting(meeting)
                .delegate(delegate)
                .jujuNum(dto.getJujuNum())
                .fileName(dto.getFileName())
                .filePath(dto.getFilePath())
                .submittedAt(dto.getSubmittedAt())
                .status(ApprovalStatus.valueOf(String.valueOf(dto.getStatus()))) // 수정된 변환 로직 사용
                .approvedAt(dto.getApprovedAt())
                .rejectionReason(dto.getRejectionReason())
                .ownedStocks(dto.getOwnedStocks())
                .delegatedStocks(dto.getDelegatedStocks())
                .build();
    }
}
