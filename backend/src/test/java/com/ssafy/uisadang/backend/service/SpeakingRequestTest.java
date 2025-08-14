package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.SpeakingStatus;
import com.ssafy.uisadang.backend.constants.UserRole;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.SpeakingRequest;
import com.ssafy.uisadang.backend.dto.SpeakingRequestDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.SpeakingRequestRepository;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@Transactional // 각 테스트 후 DB 롤백
public class SpeakingRequestTest {

    @Autowired
    private SpeakingRequestService speakingRequestService;

    @Autowired
    private SpeakingRequestRepository speakingRequestRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private EntityManager em;

    private Long testMeetingId;
    private Long testMemberId;

    // [수정] 실제 엔티티의 @Builder를 사용하여 테스트 데이터를 생성합니다.
    @BeforeEach
    void setUp() {
        // 1. 테스트용 Member 생성
        Member member = Member.builder()
                .name("testUser")
                .email("test@email.com")
                .provider("google")
                .role(UserRole.USER) // 실제 UserRole Enum 사용
                .build();
        Member savedMember = memberRepository.save(member);

        // 2. 테스트용 Meeting 생성
        Meeting meeting = Meeting.builder()
                .title("Test Meeting")
                .description("This is a test meeting.")
                .companyName("Test Corp")
                .isOffline(false)
                .isPublic(true)
                .status(MeetingStatus.예정) // 실제 MeetingStatus Enum 사용
                .datetime(LocalDateTime.now().plusDays(1))
                .hostId(savedMember.getId()) // hostId에 생성된 member의 ID를 직접 설정
                .build();
        Meeting savedMeeting = meetingRepository.save(meeting);

        testMemberId = savedMember.getId();
        testMeetingId = savedMeeting.getId();
    }

    @Test
    @DisplayName("발언 요청 생성 성공")
    void createRequest_success() {
        // given (준비) - @BeforeEach에서 준비 완료

        // when (실행)
        SpeakingRequestDto createdRequest = speakingRequestService.createRequest(testMeetingId, testMemberId);

        // then (검증)
        assertThat(createdRequest).isNotNull();
        assertThat(createdRequest.getMeetingId()).isEqualTo(testMeetingId);
        assertThat(createdRequest.getMemberId()).isEqualTo(testMemberId);
        assertThat(createdRequest.getStatus()).isEqualTo(SpeakingStatus.대기.name());
    }

    @Test
    @DisplayName("중복 발언 요청 시 예외 발생")
    void createRequest_fail_when_duplicate() {
        // given (준비)
        speakingRequestService.createRequest(testMeetingId, testMemberId);

        // when & then (실행 및 검증)
        assertThrows(IllegalStateException.class, () -> {
            speakingRequestService.createRequest(testMeetingId, testMemberId);
        });
    }

    @Test
    @DisplayName("발언 요청 상태 변경 성공")
    void updateStatus_success() {
        // given (준비)
        SpeakingRequestDto createdRequest = speakingRequestService.createRequest(testMeetingId, testMemberId);
        Long requestId = createdRequest.getSpeakingRequestId();

        // when (실행)
        speakingRequestService.updateStatus(requestId, SpeakingStatus.승인, testMemberId);

        // then (검증)
        SpeakingRequest updatedRequest = speakingRequestRepository.findById(requestId).get();
        assertThat(updatedRequest.getStatus()).isEqualTo(SpeakingStatus.승인);
        assertThat(updatedRequest.getApprovedAt()).isNotNull();
    }

    @Test
    @DisplayName("발언 요청 삭제 성공")
    void deleteRequest_success() {
        // given (준비)
        SpeakingRequestDto createdRequest = speakingRequestService.createRequest(testMeetingId, testMemberId);
        Long requestId = createdRequest.getSpeakingRequestId();

        // when (실행)
        speakingRequestService.deleteRequest(requestId, testMemberId);

        // then (검증)
        em.flush();
        em.clear();

        boolean exists = speakingRequestRepository.existsById(requestId);
        assertThat(exists).isFalse();
    }
}

