package com.ssafy.uisadang.backend.service.agenda;
import com.ssafy.uisadang.backend.constants.AgendaType;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.domain.Agenda;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.repository.AgendaRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.service.AgendaService;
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
@Transactional // 각 테스트 후 롤백을 위해 사용
public class AgendaTest {

    @Autowired
    private AgendaService agendaService;

    @Autowired
    private AgendaRepository agendaRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    private Meeting savedMeeting;

    // 각 테스트가 실행되기 전에 공통적으로 필요한 데이터를 설정
    @BeforeEach
    void setup() {
        // 안건을 생성하려면 먼저 총회(Meeting) 데이터가 있어야 하므로 미리 생성
        Meeting meeting = Meeting.builder()
                .title("테스트용 정기 총회")
                .companyName("테스트 주식회사")
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정) // MeetingStatus Enum에 '예정'이 있어야 함
                .datetime(LocalDateTime.now().plusDays(5))
                .hostId(3423948932L)
                .build();
        savedMeeting = meetingRepository.save(meeting);
    }

    @Test
    @DisplayName("안건 생성(Create) 테스트")
    void createAgendaTest() {
        // given: 새로운 안건 정보
        AgendaDto newAgendaDto = AgendaDto.builder()
                .meetingId(savedMeeting.getId()) // 미리 생성된 총회 ID 사용
                .title("제1호 의안: 이사 보수 한도 승인의 건")
                .description("2025년 이사 보수 한도를 10억원으로 승인합니다.")
                .type(AgendaType.보통결의) // AgendaType Enum에 '보통결의'가 있어야 함
                .totalStocks(5000L)
                .build();

        // when: 안건을 생성하면
        AgendaDto createdAgenda = agendaService.createAgenda(newAgendaDto);

        // then: ID가 발급되고, 입력된 정보와 일치해야 한다.
        assertNotNull(createdAgenda.getId());
        assertThat(createdAgenda.getTitle()).isEqualTo("제1호 의안: 이사 보수 한도 승인의 건");
        assertThat(createdAgenda.getMeetingId()).isEqualTo(savedMeeting.getId());
        assertThat(createdAgenda.getType()).isEqualTo(AgendaType.보통결의);
    }

    @Test
    @DisplayName("ID로 안건 조회(Read) 테스트")
    void getAgendaByIdTest() {
        // given: 테스트용 안건 데이터를 미리 저장
        Agenda newAgenda = Agenda.builder()
                .meeting(savedMeeting)
                .title("조회용 테스트 안건")
                .type(AgendaType.특별결의)
                .build();
        Agenda savedAgenda = agendaRepository.save(newAgenda);
        Long agendaId = savedAgenda.getId();

        // when: ID로 조회하면
        AgendaDto foundAgenda = agendaService.getAgenda(agendaId);

        // then: 해당 안건이 정확히 조회되어야 한다.
        assertNotNull(foundAgenda);
        assertThat(foundAgenda.getId()).isEqualTo(agendaId);
        assertThat(foundAgenda.getTitle()).isEqualTo("조회용 테스트 안건");
    }

    @Test
    @DisplayName("존재하지 않는 ID로 안건 조회 시 예외 발생 테스트")
    void getAgendaByNonExistentIdTest() {
        // given
        Long nonExistentId = 9999L;

        // when & then
        // 존재하지 않는 ID로 조회 시 IllegalArgumentException이 발생하는지 확인
        assertThrows(IllegalArgumentException.class, () -> {
            agendaService.getAgenda(nonExistentId);
        });
    }

    @Test
    @DisplayName("특정 총회 ID로 안건 목록 조회 테스트")
    void getAgendasByMeetingIdTest() {
        // given: 특정 총회에 속한 2개의 안건을 저장
        agendaRepository.save(new Agenda(null, savedMeeting, "안건 A", "", AgendaType.보통결의, 100L));
        agendaRepository.save(new Agenda(null, savedMeeting, "안건 B", "", AgendaType.특별결의, 200L));

        // 다른 총회에 속한 안건도 하나 추가하여 필터링이 잘 되는지 확인
        Meeting anotherMeeting = meetingRepository.save(Meeting.builder().title("다른 총회").isOffline(false).isPublic(true).status(MeetingStatus.예정).datetime(LocalDateTime.now()).hostId(1234L).build());
        agendaRepository.save(new Agenda(null, anotherMeeting, "안건 C", "", AgendaType.보통결의, 300L));

        // when: 총회 ID로 조회하면
        List<AgendaDto> agendas = agendaService.getAgendasByMeetingId(savedMeeting.getId());

        // then: 해당 총회에 속한 2개의 안건만 조회되어야 한다.
        assertFalse(agendas.isEmpty());
        assertThat(agendas.size()).isEqualTo(2);
        // 결과 목록에 '안건 C'가 포함되어 있지 않은지 확인
        assertThat(agendas).extracting(AgendaDto::getTitle).containsExactlyInAnyOrder("안건 A", "안건 B");
    }

    @Test
    @DisplayName("안건 정보 업데이트(Update) 테스트")
    void updateAgendaTest() {
        // given: 수정할 원본 안건 데이터를 저장
        Agenda originalAgenda = agendaRepository.save(Agenda.builder()
                .meeting(savedMeeting)
                .title("원본 제목")
                .description("원본 설명")
                .type(AgendaType.보통결의)
                .totalStocks(100L)
                .build());

        // 수정할 내용을 담은 DTO 생성
        AgendaDto updateDto = AgendaDto.builder()
                .id(originalAgenda.getId())
                .meetingId(savedMeeting.getId())
                .title("수정된 제목")
                .description("수정된 설명입니다.")
                .type(AgendaType.특별결의)
                .totalStocks(200L)
                .build();

        // when: 안건 정보를 업데이트하면
        AgendaDto updatedAgenda = agendaService.updateAgenda(updateDto);

        // then: 반환된 DTO와 DB의 정보가 모두 수정된 내용과 일치해야 한다.
        assertThat(updatedAgenda.getTitle()).isEqualTo("수정된 제목");
        assertThat(updatedAgenda.getType()).isEqualTo(AgendaType.특별결의);

        Agenda dbAgenda = agendaRepository.findById(originalAgenda.getId()).get();
        assertThat(dbAgenda.getTitle()).isEqualTo("수정된 제목");
        assertThat(dbAgenda.getDescription()).isEqualTo("수정된 설명입니다.");
        assertThat(dbAgenda.getTotalStocks()).isEqualTo(200L);
    }

    @Test
    @DisplayName("안건 삭제(Delete) 테스트")
    void deleteAgendaTest() {
        // given: 삭제할 안건 데이터를 저장
        Agenda agendaToDelete = agendaRepository.save(Agenda.builder()
                .meeting(savedMeeting)
                .title("삭제될 안건")
                .type(AgendaType.보통결의)
                .build());
        Long agendaId = agendaToDelete.getId();

        // when: 해당 안건을 삭제하면
        agendaService.deleteAgenda(agendaId);

        // then: 다시 조회했을 때 결과가 없어야 한다.
        boolean exists = agendaRepository.existsById(agendaId);
        assertFalse(exists);
    }
}
