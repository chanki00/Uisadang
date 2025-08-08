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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// 파일 관련 import 제거
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ProxyServiceImpl implements ProxyService {

    private final ProxyRepository proxyRepository;
    private final MeetingRepository meetingRepository;
    private final MemberRepository memberRepository;

    // @Value 필드 제거

    @Override
    @Transactional
    // 인터페이스와 동일하게 파라미터 및 throws 구문 수정
    public ProxyDto createProxy(ProxyDto dto) {
        // 1. 연관 엔티티 조회
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("해당 총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new EntityNotFoundException("해당 회원을 찾을 수 없습니다. ID: " + dto.getMemberId()));

        // 2. 파일 저장 로직 전체 제거

        // 3. DTO -> Entity 변환 (파일 관련 필드 설정 제거)
        Proxy proxy = Proxy.builder()
                .meeting(meeting)
                .member(member)
                .jujuNum(dto.getJujuNum())
                .nationality(dto.getNationality())
                .notaryOffice(dto.getNotaryOffice())
                .delegatedStocks(dto.getDelegatedStocks())
                .proxyType(dto.getProxyType())
                // .fileName(...) 및 .filePath(...) 빌더 체인 제거
                .build();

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
    // throws IOException 제거
    public void deleteProxy(Long proxyId) {
        Proxy proxy = proxyRepository.findById(proxyId)
                .orElseThrow(() -> new EntityNotFoundException("해당 위임장을 찾을 수 없습니다. ID: " + proxyId));

        // 물리적 파일 삭제 로직 전체 제거

        // DB에서 엔티티 삭제
        proxyRepository.delete(proxy);
    }

    // Entity -> DTO 변환 헬퍼 메소드 (원본 유지)
    // 만약 Proxy, ProxyDto 객체에서도 fileName, filePath를 제거하셨다면 이 부분도 수정해야 합니다.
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
