package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.AgendaType;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class SplitVoteTest {

    @Autowired
    private SplitVoteService splitVoteService;

    // --- 테스트 데이터 생성을 위한 의존성 주입 ---
    @Autowired
    private MeetingService meetingService;
    @Autowired
    private AgendaService agendaService;
    @Autowired
    private MemberRepository memberRepository; // 사용자 생성을 위해 MemberRepository 주입

    // 각 테스트에서 공통으로 사용할 데이터
    private MeetingDto testMeeting;
    private AgendaDto testAgenda;
    private Member testRequester; // 테스트용 사용자(신청자)

    @BeforeEach
    void setUp() {
        // 1. 테스트용 사용자(신청자)를 먼저 생성합니다.
        testRequester = memberRepository.save(Member.builder()
                .email("test.requester@example.com")
                .name("테스트신청자")
                // ... 기타 Member 엔티티의 필수 필드들을 여기에 추가 ...
                .build());

        // 2. 생성된 사용자를 'host'로 하여 테스트용 총회를 생성합니다.
        MeetingDto meetingDto = MeetingDto.builder()
                .title("테스트용 정기총회")
                .hostId(testRequester.getId()) // DTO에 hostId를 설정하여 전달
                .datetime(LocalDateTime.now().plusDays(30))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build();
        testMeeting = meetingService.createMeeting(meetingDto);

        // 3. 생성된 총회를 기반으로 테스트용 안건을 생성합니다.
        AgendaDto agendaDto = AgendaDto.builder()
                .meetingId(testMeeting.getId())
                .title("테스트 안건: 이사 선임의 건")
                .type(AgendaType.보통결의)
                .build();
        testAgenda = agendaService.createAgenda(agendaDto);
    }

    @Test
    @DisplayName("성공: 불통일 의결권 신청 생성")
    void createSplitVoteTest() {
        // given: 새로운 신청 정보
        SplitVoteDto newDto = SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum("SH-001")
                .stocks(1000L)
                .fileName("proof.pdf")
                .filePath("/uploads/proof.pdf")
                .build();

        // when: 신청을 생성하면 (requesterId를 전달하고, 파일 부분은 null로 처리)
        // 파일 처리 로직은 Controller의 별도 API(/uploads)에서 담당하므로 Service 테스트에서는 null을 전달합니다.
        SplitVoteDto createdDto = splitVoteService.createSplitVote(newDto, testRequester.getId(), null);

        // then: ID가 발급되고, 모든 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getRequesterId()).isEqualTo(testRequester.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-001");
        assertThat(createdDto.getStatus()).isEqualTo(SplitVoteStatus.대기);
        assertThat(createdDto.getFileName()).isEqualTo("proof.pdf");
        assertThat(createdDto.getFilePath()).isEqualTo("/uploads/proof.pdf");
    }

    @Test
    @DisplayName("성공: 신청자 ID로 신청 목록 조회")
    void getSplitVotesByRequesterIdTest() {
        // given: 현재 테스트 사용자로 2개의 신청을 생성
        createDummySplitVote("SH-REQ-001", 100L);
        createDummySplitVote("SH-REQ-002", 200L);

        // when: 신청자 ID로 신청 목록을 조회하면
        List<SplitVoteDto> foundList = splitVoteService.getSplitVotesByRequesterId(testRequester.getId());

        // then: 정확히 2개의 신청만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 신청 상태를 '승인'으로 변경")
    void updateStatusToApprovedTest() {
        // given: 상태를 변경할 신청을 미리 생성
        SplitVoteDto createdDto = createDummySplitVote("SH-003", 200L);

        // when: 상태를 '승인'으로 변경하면 (서비스 인터페이스에 맞게 Enum 타입을 직접 사용)
        SplitVoteDto updatedDto = splitVoteService.updateSplitVoteStatus(createdDto.getId(), SplitVoteStatus.승인, null);

        // then: 상태가 '승인'으로 바뀌고, 승인 일시가 기록되어야 한다.
        assertThat(updatedDto.getStatus()).isEqualTo(SplitVoteStatus.승인);
        assertNotNull(updatedDto.getApprovedAt());
        assertNull(updatedDto.getRejectionReason());
    }

    @Test
    @DisplayName("성공: 신청 삭제")
    void deleteSplitVoteTest() {
        // given: 삭제할 신청을 미리 생성
        SplitVoteDto createdDto = createDummySplitVote("SH-005", 100L);
        Long idToDelete = createdDto.getId();

        // when: 해당 신청을 삭제하면
        splitVoteService.deleteSplitVote(idToDelete);

        // then: 다시 조회했을 때 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            splitVoteService.getSplitVoteById(idToDelete);
        });
    }

    @Test
    @DisplayName("실패: 존재하지 않는 총회 ID로 신청 생성 시 예외 발생")
    void createSplitVote_WithNonExistentMeeting_ShouldThrowException() {
        // given: 존재하지 않는 총회 ID를 사용한 신청 정보
        Long nonExistentMeetingId = 9999L;
        SplitVoteDto dto = SplitVoteDto.builder()
                .meetingId(nonExistentMeetingId)
                .agendaId(testAgenda.getId())
                .jujuNum("SH-FAIL-01")
                .stocks(100L)
                .build();

        // when & then: 신청 생성 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            // 서비스 호출 시그니처를 올바르게 수정
            splitVoteService.createSplitVote(dto, testRequester.getId(), null);
        });
    }

    // --- 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드---
    private SplitVoteDto createDummySplitVote(String jujuNum, Long stocks) {
        SplitVoteDto dtoToCreate = SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum(jujuNum)
                .stocks(stocks)
                .fileName(jujuNum + "_dummy.pdf")
                .filePath("/uploads/dummy/" + jujuNum + "_dummy.pdf")
                .build();

        // createSplitVote 호출 시 반드시 requesterId를 전달하고, 파일은 null로 처리
        return splitVoteService.createSplitVote(dtoToCreate, testRequester.getId(), null);
    }
}
