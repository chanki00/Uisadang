package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.constants.ProxyType;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Proxy;
import com.ssafy.uisadang.backend.dto.ProxyDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.ProxyRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@Transactional // 각 테스트 후 롤백을 위해 사용
public class ProxyTest {

    @Autowired
    private ProxyService proxyService;

    @Autowired
    private ProxyRepository proxyRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private EntityManager em;

    private Member member; // 위임장을 생성할 사용자
    private Meeting meeting;

    @BeforeEach
    void setUp() {
        // given: 모든 테스트 전에 필요한 기본 데이터 설정
        member = memberRepository.save(Member.builder().name("테스트유저").email("test@example.com").build());
        meeting = meetingRepository.save(Meeting.builder().title("테스트 주주총회").datetime(LocalDateTime.now()).isOffline(false).isPublic(true).status(MeetingStatus.예정).build());

        em.flush();
        em.clear();
    }

    @Test
    @DisplayName("위임장 생성 테스트")
    void createProxyTest() {
        // given
        // 인증된 사용자의 ID를 가정
        Long userId = member.getId();

        // DTO에는 위임장 생성 주체(memberId)에 대한 정보가 없음
        ProxyDto dto = ProxyDto.builder()
                .meetingId(meeting.getId())
                .jujuNum("SH-001")
                .proxyType(ProxyType.일반)
                .build();

        // when
        // [수정] 서비스 호출 시, 인증된 userId를 함께 전달
        ProxyDto createdDto = proxyService.createProxy(dto, userId);

        // then
        assertThat(createdDto.getProxyId()).isNotNull();
        assertThat(createdDto.getStatus()).isEqualTo(ProxyStatus.대기);
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-001");
        // [추가] 생성된 위임장의 소유자(memberId)가 인증된 사용자의 ID와 일치하는지 확인
        assertThat(createdDto.getMemberId()).isEqualTo(userId);
    }

    @Test
    @DisplayName("ID로 위임장 조회 테스트")
    void getProxyByIdTest() {
        // given: 테스트용 위임장 미리 저장
        Proxy savedProxy = proxyRepository.save(Proxy.builder()
                .meeting(meeting).member(member).jujuNum("SH-002").proxyType(ProxyType.공증)
                .status(ProxyStatus.대기).submittedAt(LocalDateTime.now())
                .build());

        // when
        ProxyDto foundDto = proxyService.getProxyById(savedProxy.getId());

        // then
        assertThat(foundDto.getProxyId()).isEqualTo(savedProxy.getId());
        assertThat(foundDto.getJujuNum()).isEqualTo("SH-002");
    }

    @Test
    @DisplayName("총회별 위임장 목록 조회 테스트")
    void getProxiesByMeetingIdTest() {
        // given
        proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());

        // when
        List<ProxyDto> proxies = proxyService.getProxiesByMeetingId(meeting.getId());

        // then
        assertThat(proxies.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 위임받은 사용자가 상태를 '승인'으로 변경")
    void updateProxyStatusToApprovedTest() {
        // given
        Proxy savedProxy = proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        Long approverId = member.getId(); // 이 위임장을 받은 사용자(대리인)의 ID

        // when
        ProxyDto updatedDto = proxyService.updateProxyStatus(savedProxy.getId(), ProxyStatus.승인, null, approverId); // 사용자 ID 전달

        // then
        assertThat(updatedDto.getStatus()).isEqualTo(ProxyStatus.승인);
        assertThat(updatedDto.getApprovedAt()).isNotNull();
        assertThat(updatedDto.getRejectionReason()).isNull();
    }

    @Test
    @DisplayName("성공: 위임받은 사용자가 상태를 '반려'로 변경")
    void updateProxyStatusToRejectedTest() {
        // given
        Proxy savedProxy = proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        String reason = "서명 누락";
        Long approverId = member.getId(); // 이 위임장을 받은 사용자(대리인)의 ID

        // when
        ProxyDto updatedDto = proxyService.updateProxyStatus(savedProxy.getId(), ProxyStatus.반려, reason, approverId); // 사용자 ID 전달

        // then
        assertThat(updatedDto.getStatus()).isEqualTo(ProxyStatus.반려);
        assertThat(updatedDto.getRejectionReason()).isEqualTo(reason);
        assertThat(updatedDto.getApprovedAt()).isNull();
    }


    @Test
    @DisplayName("성공: 위임장을 생성한 사용자가 삭제를 요청하면 정상 삭제된다")
    void deleteProxyTest_Success_When_Owner_Deletes() {
        // given
        Proxy savedProxy = proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        Long ownerId = member.getId(); // 위임장을 생성한 사용자(위임자)의 ID
        em.flush();

        // when
        proxyService.deleteProxy(savedProxy.getId(), ownerId); // 사용자 ID 전달
        em.flush();

        // then
        Optional<Proxy> result = proxyRepository.findById(savedProxy.getId());
        assertTrue(result.isEmpty());
    }

}
