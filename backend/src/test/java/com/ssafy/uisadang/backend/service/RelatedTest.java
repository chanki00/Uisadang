package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.AgendaType;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.RelatedDto;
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
public class RelatedTest {

    @Autowired
    private RelatedService relatedService;

    // --- 테스트 데이터 생성을 위한 의존성 주입 ---
    @Autowired
    private MeetingService meetingService; // MeetingDto 구조를 반영하기 위해 Service 사용
    @Autowired
    private AgendaService agendaService;   // AgendaDto 구조를 반영하기 위해 Service 사용
    @Autowired
    private MemberRepository memberRepository; // 사용자 생성을 위해 Repository 사용

    // 각 테스트에서 공통으로 사용할 데이터
    private MeetingDto testMeeting;
    private AgendaDto testAgenda;
    private Member testSubmitter;

    @BeforeEach
    void setUp() {
        // 1. 테스트용 사용자(신고 제출자)를 먼저 생성합니다.
        testSubmitter = memberRepository.save(Member.builder()
                .email("test.submitter@example.com")
                .name("테스트제출자")
                // ... 기타 Member 엔티티의 필수 필드들을 여기에 추가 ...
                .build());

        // 2. 생성된 사용자를 'host'로 하여 테스트용 총회를 생성합니다. (MeetingDto 사용)
        MeetingDto meetingDto = MeetingDto.builder()
                .title("테스트용 정기총회")
                .hostId(testSubmitter.getId()) // DTO에 hostId를 설정하여 전달
                .datetime(LocalDateTime.now().plusDays(30))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build();
        // createMeeting 서비스는 내부적으로 hostId를 이용해 Member를 조회하고 관계를 설정해야 합니다.
        testMeeting = meetingService.createMeeting(meetingDto);

        // 3. 생성된 총회를 기반으로 테스트용 안건을 생성합니다. (AgendaDto 사용)
        AgendaDto agendaDto = AgendaDto.builder()
                .meetingId(testMeeting.getId()) // DTO에 meetingId를 설정
                .title("테스트 안건: 이사 선임의 건")
                .type(AgendaType.보통결의)
                .description("신규 이사 선임에 대한 안건입니다.")
                .build();
        testAgenda = agendaService.createAgenda(agendaDto);
    }

    @Test
    @DisplayName("성공: 이해관계자 신고 생성")
    void createRelatedTest() {
        // given: 새로운 신고 정보
        RelatedDto newDto = RelatedDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum("SH-DEC-001")
                .reason("해당 안건의 후보자와 특수관계인임")
                .fileName("proof.pdf")
                .filePath("/uploads/proof.pdf")
                .build();

        // when: 신고를 생성하면 (서비스 호출 시 submitterId와 file(null)을 함께 전달)
        RelatedDto createdDto = relatedService.createRelated(newDto, testSubmitter.getId(), null);

        // then: ID가 발급되고, 모든 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getSubmitterId()).isEqualTo(testSubmitter.getId());
        assertThat(createdDto.getMeetingId()).isEqualTo(testMeeting.getId());
        assertThat(createdDto.getAgendaId()).isEqualTo(testAgenda.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("SH-DEC-001");
        assertThat(createdDto.getReason()).isEqualTo("해당 안건의 후보자와 특수관계인임");
    }

    @Test
    @DisplayName("성공: ID로 신고 단건 조회")
    void getRelatedByIdTest() {
        // given: 조회할 신고를 미리 생성
        RelatedDto createdDto = createDummyRelated("SH-DEC-002", "Dummy Reason");
        Long relatedId = createdDto.getId();

        // when: 해당 ID로 신고를 조회하면
        RelatedDto foundDto = relatedService.getRelatedById(relatedId);

        // then: 정보가 정확히 조회되어야 한다.
        assertNotNull(foundDto);
        assertThat(foundDto.getId()).isEqualTo(relatedId);
        assertThat(foundDto.getJujuNum()).isEqualTo("SH-DEC-002");
    }

    @Test
    @DisplayName("성공: 제출자 ID로 신고 목록 조회")
    void getRelatedBySubmitterIdTest() {
        // given: 현재 테스트 사용자로 2개의 신고를 생성
        createDummyRelated("SH-SUB-001", "첫 번째 신고");
        createDummyRelated("SH-SUB-002", "두 번째 신고");

        // when: 제출자 ID로 신고 목록을 조회하면
        List<RelatedDto> foundList = relatedService.getRelatedBySubmitterId(testSubmitter.getId());

        // then: 정확히 2개의 신고만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 신고 삭제")
    void deleteRelatedTest() {
        // given: 삭제할 신고를 미리 생성
        RelatedDto createdDto = createDummyRelated("SH-DEC-005", "To be deleted");
        Long relatedId = createdDto.getId();

        // when: 해당 신고를 삭제하면
        relatedService.deleteRelated(relatedId);

        // then: 다시 조회했을 때 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            relatedService.getRelatedById(relatedId);
        });
    }

    @Test
    @DisplayName("실패: 존재하지 않는 안건 ID로 신고 생성 시 예외 발생")
    void createRelated_WithNonExistentAgenda_ShouldThrowException() {
        // given: 존재하지 않는 안건 ID를 사용한 신고 정보
        Long nonExistentAgendaId = 9999L;
        RelatedDto dto = RelatedDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(nonExistentAgendaId)
                .jujuNum("SH-FAIL-01")
                .reason("실패 테스트")
                .build();

        // when & then: 신고 생성 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            relatedService.createRelated(dto, testSubmitter.getId(), null);
        });
    }

    // 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드
    private RelatedDto createDummyRelated(String jujuNum, String reason) {
        RelatedDto dto = RelatedDto.builder()
                .meetingId(testMeeting.getId())
                .agendaId(testAgenda.getId())
                .jujuNum(jujuNum)
                .reason(reason)
                .build();
        // createRelated 호출 시 반드시 submitterId를 전달해야 함
        return relatedService.createRelated(dto, testSubmitter.getId(), null);
    }
}
