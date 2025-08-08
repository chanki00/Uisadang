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
// [수정] 인터페이스에 맞게 userId 파라미터를 추가합니다.
    public ProxyDto createProxy(ProxyDto dto, Long userId) {
        // 1. 연관 엔티티 'Meeting' 조회
        Meeting meeting = meetingRepository.findById(dto.getMeetingId())
                .orElseThrow(() -> new EntityNotFoundException("해당 총회를 찾을 수 없습니다. ID: " + dto.getMeetingId()));

        // 2. 위임장을 생성하는 'Member' 조회
        // [수정] DTO의 memberId 대신, 보안 토큰에서 가져온 userId를 사용합니다.
        Member member = memberRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("해당 회원을 찾을 수 없습니다. ID: " + userId));

        // 3. DTO -> Entity 변환
        Proxy proxy = Proxy.builder()
                .meeting(meeting)
                .member(member) // 인증된 사용자로 설정
                .jujuNum(dto.getJujuNum())
                .nationality(dto.getNationality())
                .notaryOffice(dto.getNotaryOffice())
                .delegatedStocks(dto.getDelegatedStocks())
                .proxyType(dto.getProxyType())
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
