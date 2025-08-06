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

    @Test
    @DisplayName("성공: 불통일 의결권 신청 생성 (파일 경로 포함)")
    void createSplitVoteTest() {
        // given: 새로운 신청 정보 (파일 이름과 경로 포함)
        SplitVoteDto newSplitVoteDto = SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum("SH-001")
                .stocks(1000L)
                .fileName("proof.pdf") // 가상 파일 이름 설정
                .filePath("/uploads/split_vote/proof.pdf") // 가상 파일 경로 설정
                .build();

        // when: 신청을 생성하면
        SplitVoteDto createdDto = splitVoteService.createSplitVote(newSplitVoteDto);

        // then: ID가 발급되고, 파일 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-001");
        assertThat(createdDto.getStatus()).isEqualTo(SplitVoteStatus.대기);
        assertThat(createdDto.getFileName()).isEqualTo("proof.pdf");
        assertThat(createdDto.getFilePath()).isEqualTo("/uploads/split_vote/proof.pdf");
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
    @DisplayName("성공: 총회 ID로 신청 목록 조회")
    void getSplitVotesByMeetingIdTest() {
        // given: 테스트 총회에 2개의 신청을 미리 생성
        createDummySplitVote("SH-FOR-MEETING-1", 100L);
        createDummySplitVote("SH-FOR-MEETING-2", 200L);

        // 다른 총회를 만들어 이 총회에는 영향을 주지 않아야 함을 확인
        MeetingDto otherMeeting = meetingService.createMeeting(MeetingDto.builder().title("다른 총회").datetime(LocalDateTime.now().plusDays(1)).isOffline(true).isPublic(true).status(MeetingStatus.예정).build());
        AgendaDto otherAgenda = agendaService.createAgenda(AgendaDto.builder().meetingId(otherMeeting.getId()).title("다른 안건").type(AgendaType.보통결의).build());
        splitVoteService.createSplitVote(SplitVoteDto.builder()
                .meetingId(otherMeeting.getId())
                .agendaId(otherAgenda.getId())
                .jujuNum("SH-OTHER")
                .stocks(50L)
                .fileName("other.pdf") // 파일 정보 추가
                .filePath("/other/path/other.pdf") // 파일 정보 추가
                .build());

        // when: 테스트 총회 ID로 신청 목록을 조회하면
        List<SplitVoteDto> foundList = splitVoteService.getSplitVotesByMeetingId(testMeeting.getId());

        // then: 정확히 2개의 신청만 조회되어야 하고, 파일 정보도 포함해야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
        assertThat(foundList.get(0).getFileName()).isNotNull();
        assertThat(foundList.get(0).getFilePath()).isNotNull();
    }

    @Test
    @DisplayName("성공: 신청 상태를 '승인'으로 변경")
    void updateStatusToApprovedTest() {
        // given: 상태를 변경할 신청을 미리 생성
        SplitVoteDto createdDto = createDummySplitVote("SH-003", 200L);

        // when: 상태를 '승인'으로 변경하면
        SplitVoteDto updatedDto = splitVoteService.updateSplitVoteStatus(createdDto.getId(), "승인", null);

        // then: 상태가 '승인'으로 바뀌고, 기존 파일 정보는 유지되어야 한다.
        assertThat(updatedDto.getStatus()).isEqualTo(SplitVoteStatus.승인);
        assertNotNull(updatedDto.getApprovedAt());
        assertNull(updatedDto.getRejectionReason());
        assertThat(updatedDto.getFileName()).isEqualTo(createdDto.getFileName()); // 파일 정보 유지 확인
        assertThat(updatedDto.getFilePath()).isEqualTo(createdDto.getFilePath()); // 파일 정보 유지 확인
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

    // --- (이하 다른 테스트들도 createDummySplitVote 헬퍼 메서드를 통해 파일 정보를 포함하게 됩니다.) ---

    @Test
    @DisplayName("성공: 안건 ID로 신청 목록 조회")
    void getSplitVotesByAgendaIdTest() {
        // given
        createDummySplitVote("JUJU-AGENDA-1", 100L);
        createDummySplitVote("JUJU-AGENDA-2", 200L);
        // ... (헬퍼 메서드가 파일 정보를 넣어주므로 기존 코드 그대로 사용 가능)

        // when
        List<SplitVoteDto> foundList = splitVoteService.getSplitVotesByAgendaId(testAgenda.getId());

        // then
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    // ... 다른 테스트들 생략 ...

    // --- 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드 ---
    private SplitVoteDto createDummySplitVote(String jujuNum, Long stocks) {
        // DTO를 생성할 때 가상의 파일 이름과 경로를 설정
        SplitVoteDto dtoToCreate = SplitVoteDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum(jujuNum)
                .stocks(stocks)
                .fileName(jujuNum + "_dummy.pdf") // 더미 파일 이름
                .filePath("/uploads/dummy/" + jujuNum + "_dummy.pdf") // 더미 파일 경로
                .build();

        // **중요**: 이 테스트는 서비스 로직에 파일 처리(MultipartFile)가 없다는 가정 하에 동작합니다.
        return splitVoteService.createSplitVote(dtoToCreate);
    }
}
