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

// 파일 관련 import 제거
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

    // [수정] 파일 관련 테스트 설정 제거
    // @TempDir, @DynamicPropertySource 제거

    private Member member; // 위임받는 대리인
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
    @DisplayName("위임장 생성 테스트") // [수정] 테스트 이름 변경
    void createProxyTest() { // [수정] throws IOException 제거
        // given
        ProxyDto dto = ProxyDto.builder()
                .meetingId(meeting.getId())
                .memberId(member.getId())
                .jujuNum("SH-001")
                .proxyType(ProxyType.일반)
                .build();
        // [수정] MockMultipartFile 제거

        // when
        // [수정] 파일 인자 없이 서비스 호출
        ProxyDto createdDto = proxyService.createProxy(dto);

        // then
        assertThat(createdDto.getProxyId()).isNotNull();
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-001");
        assertThat(createdDto.getStatus()).isEqualTo(ProxyStatus.대기);

        // [수정] 파일 관련 검증 로직 제거
    }

    @Test
    @DisplayName("ID로 위임장 조회 테스트")
    void getProxyByIdTest() {
        // given: 테스트용 위임장 미리 저장
        Proxy savedProxy = proxyRepository.save(Proxy.builder()
                .meeting(meeting).member(member).jujuNum("SH-002").proxyType(ProxyType.공증)
                .status(ProxyStatus.대기).submittedAt(LocalDateTime.now())
                .build()); // [수정] filePath 제거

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
        // [수정] filePath 제거

        // when
        List<ProxyDto> proxies = proxyService.getProxiesByMeetingId(meeting.getId());

        // then
        assertThat(proxies.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("위임장 상태 '승인' 변경 테스트")
    void updateProxyStatusToApprovedTest() {
        // given
        Proxy savedProxy = proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        // [수정] filePath 제거

        // when
        ProxyDto updatedDto = proxyService.updateProxyStatus(savedProxy.getId(), ProxyStatus.승인, null);

        // then
        assertThat(updatedDto.getStatus()).isEqualTo(ProxyStatus.승인);
        assertThat(updatedDto.getApprovedAt()).isNotNull();
        assertThat(updatedDto.getRejectionReason()).isNull();
    }

    @Test
    @DisplayName("위임장 상태 '반려' 변경 테스트")
    void updateProxyStatusToRejectedTest() {
        // given
        Proxy savedProxy = proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        // [수정] filePath 제거
        String reason = "서명 누락";

        // when
        ProxyDto updatedDto = proxyService.updateProxyStatus(savedProxy.getId(), ProxyStatus.반려, reason);

        // then
        assertThat(updatedDto.getStatus()).isEqualTo(ProxyStatus.반려);
        assertThat(updatedDto.getRejectionReason()).isEqualTo(reason);
        assertThat(updatedDto.getApprovedAt()).isNull();
    }

    @Test
    @DisplayName("위임장 삭제 테스트") // [수정] 테스트 이름 변경
    void deleteProxyTest() { // [수정] throws IOException 제거
        // given
        Proxy savedProxy = proxyRepository.save(Proxy.builder().meeting(meeting).member(member).proxyType(ProxyType.일반).status(ProxyStatus.대기).submittedAt(LocalDateTime.now()).build());
        // [수정] 파일 생성 및 filePath 설정 제거
        em.flush();

        // when
        proxyService.deleteProxy(savedProxy.getId());
        em.flush();

        // then
        // DB에서 삭제되었는지 확인
        Optional<Proxy> result = proxyRepository.findById(savedProxy.getId());
        assertTrue(result.isEmpty());

        // [수정] 물리적 파일 삭제 여부 확인 로직 제거
    }
}
