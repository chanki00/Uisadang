package com.ssafy.uisadang.backend.service.splitvotetest;

import com.ssafy.uisadang.backend.constants.AgendaType;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.service.AgendaService;
import com.ssafy.uisadang.backend.service.MeetingService;
import com.ssafy.uisadang.backend.service.SplitVoteService;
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

    // --- 테스트 데이터 생성을 위한 사전 준비 ---
    @Autowired
    private MeetingService meetingService;
    @Autowired
    private AgendaService agendaService;

    private MeetingDto testMeeting;
    private AgendaDto testAgenda;

    @BeforeEach
    void setUp() {
        // 1. 테스트용 총회 생성
        testMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("테스트용 정기총회")
                .datetime(LocalDateTime.now().plusDays(30))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build());

        // 2. 테스트용 안건 생성
        testAgenda = agendaService.createAgenda(AgendaDto.builder()
                .meetingId(testMeeting.getId())
                .title("테스트 안건: 이사 선임")
                .type(AgendaType.보통결의)
                .build());
    }

    // --- 기존 테스트 메서드 ---

    @Test
    @DisplayName("성공: 불통일 의결권 신청 생성(Create)")
    void createSplitVoteTest() {
        // given: 새로운 신청 정보
        SplitVoteDto newSplitVoteDto = SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum("SH-001")
                .stocks(1000L)
                .rejectionReason("")
                .build();

        // when: 신청을 생성하면
        SplitVoteDto createdDto = splitVoteService.createSplitVote(newSplitVoteDto);

        // then: ID가 발급되고, 초기 상태는 '대기'여야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-001");
        assertThat(createdDto.getStatus()).isEqualTo(SplitVoteStatus.대기);
        assertNotNull(createdDto.getRequestedAt());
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
            splitVoteService.createSplitVote(dto);
        });
    }

    @Test
    @DisplayName("성공: 총회 ID로 신청 목록 조회(Read by Meeting ID)")
    void getSplitVotesByMeetingIdTest() {
        // given: 테스트 총회에 2개의 신청을 미리 생성
        createDummySplitVote("SH-FOR-MEETING-1", 100L);
        createDummySplitVote("SH-FOR-MEETING-2", 200L);

        // 다른 총회를 만들어 이 총회에는 영향을 주지 않아야 함을 확인
        MeetingDto otherMeeting = meetingService.createMeeting(MeetingDto.builder().title("다른 총회").datetime(LocalDateTime.now().plusDays(1)).isOffline(true).isPublic(true).status(MeetingStatus.예정).build());
        AgendaDto otherAgenda = agendaService.createAgenda(AgendaDto.builder().meetingId(otherMeeting.getId()).title("다른 안건").type(AgendaType.보통결의).build());
        splitVoteService.createSplitVote(SplitVoteDto.builder().meetingId(otherMeeting.getId()).agendaId(otherAgenda.getId()).jujuNum("SH-OTHER").stocks(50L).build());

        // when: 테스트 총회 ID로 신청 목록을 조회하면
        List<SplitVoteDto> foundList = splitVoteService.getSplitVotesByMeetingId(testMeeting.getId());

        // then: 정확히 2개의 신청만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 신청 상태를 '승인'으로 변경(Update)")
    void updateStatusToApprovedTest() {
        // given: 상태를 변경할 신청을 미리 생성
        SplitVoteDto createdDto = createDummySplitVote("SH-003", 200L);

        // when: 상태를 '승인'으로 변경하면
        SplitVoteDto updatedDto = splitVoteService.updateSplitVoteStatus(createdDto.getId(), "승인", null);

        // then: 상태가 '승인'으로 바뀌고, 승인일시가 기록되어야 한다.
        assertThat(updatedDto.getStatus()).isEqualTo(SplitVoteStatus.승인);
        assertNotNull(updatedDto.getApprovedAt());
        assertNull(updatedDto.getRejectionReason());
    }

    @Test
    @DisplayName("실패: 존재하지 않는 ID의 상태 변경 시 예외 발생")
    void updateStatus_WithNonExistentId_ShouldThrowException() {
        // given: 존재하지 않는 신청 ID
        Long nonExistentId = 9999L;

        // when & then: 상태 변경 시도 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            splitVoteService.updateSplitVoteStatus(nonExistentId, "승인", null);
        });
    }

    @Test
    @DisplayName("성공: 신청 삭제(Delete)")
    void deleteSplitVoteTest() {
        // given: 삭제할 신청을 미리 생성
        SplitVoteDto createdDto = createDummySplitVote("SH-005", 100L);

        // when: 해당 신청을 삭제하면
        splitVoteService.deleteSplitVote(createdDto.getId());

        // then: 다시 조회했을 때 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            splitVoteService.getSplitVoteById(createdDto.getId());
        });
    }

    // --- 새로 추가된 기능에 대한 테스트 ---

    @Test
    @DisplayName("성공: 안건 ID로 신청 목록 조회")
    void getSplitVotesByAgendaIdTest() {
        // given:
        // 1. 테스트 안건(testAgenda)에 2개의 신청을 생성
        createDummySplitVote("JUJU-AGENDA-1", 100L);
        createDummySplitVote("JUJU-AGENDA-2", 200L);

        // 2. 다른 안건을 만들고, 이 안건에는 영향을 주지 않아야 함을 확인
        AgendaDto otherAgenda = agendaService.createAgenda(AgendaDto.builder()
                .meetingId(testMeeting.getId())
                .title("영향 없는 다른 안건")
                .type(AgendaType.보통결의)
                .build());
        splitVoteService.createSplitVote(SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(otherAgenda.getId())
                .jujuNum("JUJU-OTHER-AGENDA")
                .stocks(50L).build());

        // when: 테스트 안건 ID로 목록을 조회하면
        List<SplitVoteDto> foundList = splitVoteService.getSplitVotesByAgendaId(testAgenda.getId());

        // then: 정확히 2개의 신청만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 주주 번호로 신청 목록 조회")
    void getSplitVotesByJujuNumTest() {
        // given: 같은 주주가 다른 안건에 대해 2개의 신청을 함
        createDummySplitVote("TARGET-JUJU-007", 100L);

        AgendaDto anotherAgenda = agendaService.createAgenda(AgendaDto.builder()
                .meetingId(testMeeting.getId())
                .title("추가 안건")
                .type(AgendaType.특별결의)
                .build());
        splitVoteService.createSplitVote(SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(anotherAgenda.getId())
                .jujuNum("TARGET-JUJU-007")
                .stocks(500L).build());

        // 다른 주주의 신청
        createDummySplitVote("OTHER-JUJU-001", 300L);

        // when: 특정 주주 번호로 목록을 조회하면
        List<SplitVoteDto> foundList = splitVoteService.getSplitVotesByJujuNum("TARGET-JUJU-007");

        // then: 해당 주주가 신청한 2개의 신청만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 상태(Status)로 신청 목록 조회")
    void getSplitVotesByStatusTest() {
        // given: '승인' 상태인 신청 2개와 '대기' 상태인 신청 1개를 생성
        SplitVoteDto approvedVote1 = createDummySplitVote("STATUS-JUJU-1", 100L);
        SplitVoteDto approvedVote2 = createDummySplitVote("STATUS-JUJU-2", 200L);
        createDummySplitVote("STATUS-JUJU-3", 300L); // 이 신청은 '대기' 상태로 둠

        splitVoteService.updateSplitVoteStatus(approvedVote1.getId(), "승인", null);
        splitVoteService.updateSplitVoteStatus(approvedVote2.getId(), "승인", null);

        // when: '승인' 상태로 목록을 조회하면
        List<SplitVoteDto> approvedList = splitVoteService.getSplitVotesByStatus(SplitVoteStatus.승인);

        // then: 정확히 2개의 신청만 조회되어야 한다.
        assertThat(approvedList).isNotNull();
        assertThat(approvedList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 총회 ID와 주주 번호로 단건 조회")
    void getSplitVoteByMeetingAndJujuTest_Success() {
        // given: 특정 총회에 특정 주주가 신청을 하나 생성
        String targetJujuNum = "UNIQUE-JUJU-009";
        createDummySplitVote(targetJujuNum, 500L);

        // when: 해당 총회 ID와 주주 번호로 조회하면
        SplitVoteDto foundDto = splitVoteService.getSplitVoteByMeetingAndJuju(testMeeting.getId(), targetJujuNum);

        // then: 해당 신청 정보가 정확히 조회되어야 한다.
        assertNotNull(foundDto);
        assertThat(foundDto.getJujuNum()).isEqualTo(targetJujuNum);
        assertThat(foundDto.getMeetingId()).isEqualTo(testMeeting.getId());
    }

    @Test
    @DisplayName("실패: 총회 ID와 주주 번호로 조회 시 결과가 없으면 예외 발생")
    void getSplitVoteByMeetingAndJujuTest_Failure() {
        // given: 존재하지 않는 주주 번호
        String nonExistentJujuNum = "NON-EXISTENT-JUJU";

        // when & then: 조회 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            splitVoteService.getSplitVoteByMeetingAndJuju(testMeeting.getId(), nonExistentJujuNum);
        });
    }

    // --- 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드 ---
    private SplitVoteDto createDummySplitVote(String jujuNum, Long stocks) {
        return splitVoteService.createSplitVote(SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum(jujuNum)
                .stocks(stocks)
                .rejectionReason("")
                .build());
    }
}
