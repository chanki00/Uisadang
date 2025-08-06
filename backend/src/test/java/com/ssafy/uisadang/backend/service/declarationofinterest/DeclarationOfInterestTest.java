package com.ssafy.uisadang.backend.service.declarationofinterest;

import com.ssafy.uisadang.backend.constants.AgendaType;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.DeclarationOfInterestDto;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.service.AgendaService;
import com.ssafy.uisadang.backend.service.DeclarationOfInterestService;
import com.ssafy.uisadang.backend.service.MeetingService;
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
public class DeclarationOfInterestTest {

    @Autowired
    private DeclarationOfInterestService declarationService;

    // --- 테스트 데이터 생성을 위한 사전 준비 ---
    @Autowired
    private MeetingService meetingService;
    @Autowired
    private AgendaService agendaService;

    private MeetingDto testMeeting;
    private AgendaDto testAgenda;

    // 각 테스트가 실행되기 전에 공통적으로 필요한 데이터를 생성합니다.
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
    @DisplayName("성공: 이해관계자 신고 생성(Create)")
    void createDeclarationTest() {
        // given: 새로운 신고 정보
        DeclarationOfInterestDto newDto = DeclarationOfInterestDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum("SH-DEC-001")
                .reason("해당 안건의 후보자와 특수관계인임")
                .fileName("proof.pdf")
                .build();

        // when: 신고를 생성하면
        DeclarationOfInterestDto createdDto = declarationService.createDeclaration(newDto);

        // then: ID가 발급되고, 모든 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-DEC-001");
        assertThat(createdDto.getReason()).isEqualTo("해당 안건의 후보자와 특수관계인임");
        assertThat(createdDto.getFileName()).isEqualTo("proof.pdf");
    }

    @Test
    @DisplayName("성공: ID로 신고 단건 조회(Read)")
    void getDeclarationByIdTest() {
        // given: 조회할 신고를 미리 생성
        DeclarationOfInterestDto createdDto = createDummyDeclaration("SH-DEC-002", "Dummy Reason");
        Long declarationId = createdDto.getId();

        // when: 해당 ID로 신고를 조회하면
        DeclarationOfInterestDto foundDto = declarationService.getDeclarationById(declarationId);

        // then: 정보가 정확히 조회되어야 한다.
        assertNotNull(foundDto);
        assertThat(foundDto.getId()).isEqualTo(declarationId);
        assertThat(foundDto.getJujuNum()).isEqualTo("SH-DEC-002");
    }

    @Test
    @DisplayName("성공: 총회 ID로 신고 목록 조회(Read by Meeting ID)")
    void getDeclarationsByMeetingIdTest() {
        // given: 테스트 총회에 2개의 신고를 미리 생성
        createDummyDeclaration("SH-DEC-003", "Reason A");
        createDummyDeclaration("SH-DEC-004", "Reason B");

        // when: 테스트 총회 ID로 신고 목록을 조회하면
        List<DeclarationOfInterestDto> foundList = declarationService.getDeclarationsByMeetingId(testMeeting.getId());

        // then: 정확히 2개의 신고만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 신고 삭제(Delete)")
    void deleteDeclarationTest() {
        // given: 삭제할 신고를 미리 생성
        DeclarationOfInterestDto createdDto = createDummyDeclaration("SH-DEC-005", "To be deleted");
        Long declarationId = createdDto.getId();

        // when: 해당 신고를 삭제하면
        declarationService.deleteDeclaration(declarationId);

        // then: 다시 조회했을 때 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            declarationService.getDeclarationById(declarationId);
        });
    }

    @Test
    @DisplayName("실패: 존재하지 않는 안건 ID로 신고 생성 시 예외 발생")
    void createDeclaration_WithNonExistentAgenda_ShouldThrowException() {
        // given: 존재하지 않는 안건 ID를 사용한 신고 정보
        Long nonExistentAgendaId = 9999L;
        DeclarationOfInterestDto dto = DeclarationOfInterestDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(nonExistentAgendaId)
                .jujuNum("SH-FAIL-01")
                .reason("실패 테스트")
                .build();

        // when & then: 신고 생성 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            declarationService.createDeclaration(dto);
        });
    }

    // 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드
    private DeclarationOfInterestDto createDummyDeclaration(String jujuNum, String reason) {
        return declarationService.createDeclaration(DeclarationOfInterestDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum(jujuNum)
                .reason(reason)
                .build());
    }
}
