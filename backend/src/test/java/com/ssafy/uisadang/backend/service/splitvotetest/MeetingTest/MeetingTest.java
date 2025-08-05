package com.ssafy.uisadang.backend.service.splitvotetest.MeetingTest;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.service.MeetingService;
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
public class MeetingTest {

    @Autowired
    private MeetingService meetingService;

    @Test
    @DisplayName("총회 생성(Create) 테스트")
    void createMeetingTest() {
        // given: 새로운 총회 정보
        MeetingDto newMeetingDto = MeetingDto.builder()
                .title("2025년 정기 주주총회")
                .companyName("의사당 컴퍼니")
                .description("이번 총회는 중요한 신사업 안건들을 다룹니다.")
                .isOffline(true)
                .location("서울 본사 대회의실")
                .isPublic(true)
                .status(MeetingStatus.예정) // status는 '예정'으로 시작
                .totalStocks(100000L)
                .hostId(12234343L)
                .datetime(LocalDateTime.of(2025, 10, 25, 14, 0))
                .build();

        // when: 총회를 생성하면
        MeetingDto createdMeeting = meetingService.createMeeting(newMeetingDto);

        // then: ID가 발급되고, 입력한 정보가 정확히 저장되어야 한다.
        assertNotNull(createdMeeting.getId());
        assertThat(createdMeeting.getTitle()).isEqualTo("2025년 정기 주주총회");
        assertThat(createdMeeting.getCompanyName()).isEqualTo("의사당 컴퍼니");
        assertThat(createdMeeting.getStatus()).isEqualTo(MeetingStatus.예정);
    }

    @Test
    @DisplayName("총회 단건 조회(Read) 테스트")
    void getMeetingTest() {
        // given: 조회할 총회를 미리 생성
        MeetingDto tempMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("조회용 테스트 총회")
                .companyName("테스트 주식회사")
                .datetime(LocalDateTime.now().plusDays(10))
                .isOffline(false)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build());
        Long meetingId = tempMeeting.getId();

        // when: 해당 ID로 총회를 조회하면
        MeetingDto foundMeeting = meetingService.getMeeting(meetingId);

        // then: 해당 총회 정보가 정확히 조회되어야 한다.
        assertNotNull(foundMeeting);
        assertThat(foundMeeting.getId()).isEqualTo(meetingId);
        assertThat(foundMeeting.getTitle()).isEqualTo("조회용 테스트 총회");
    }

    @Test
    @DisplayName("전체 총회 목록 조회(Read All) 테스트")
    void getAllMeetingsTest() {
        // given: 테스트를 위해 최소 2개의 총회를 생성
        meetingService.createMeeting(MeetingDto.builder().title("총회 A").datetime(LocalDateTime.now().plusDays(1)).status(MeetingStatus.예정).isOffline(true).isPublic(true).build());
        meetingService.createMeeting(MeetingDto.builder().title("총회 B").datetime(LocalDateTime.now().plusDays(2)).status(MeetingStatus.예정).isOffline(true).isPublic(true).build());

        // when: 전체 총회 목록을 조회하면
        List<MeetingDto> allMeetings = meetingService.getAllMeetings();

        // then: 생성한 총회들을 포함한 목록이 반환되어야 한다.
        assertThat(allMeetings.size()).isGreaterThanOrEqualTo(2);
    }

    @Test
    @DisplayName("총회 정보 수정(Update) 테스트")
    void updateMeetingTest() {
        // given: 수정할 원본 총회 생성
        MeetingDto originalMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("수정 전 제목")
                .location("수정 전 장소")
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .datetime(LocalDateTime.now().plusWeeks(1))
                .build());

        // 수정할 정보를 담은 DTO 생성 (ID 포함)
        MeetingDto updateInfo = MeetingDto.builder()
                .id(originalMeeting.getId())
                .title("수정된 총회 제목!")
                .location("온라인 (Zoom)")
                .isOffline(false) // 오프라인 -> 온라인 변경
                .isPublic(originalMeeting.getIsPublic())
                .status(originalMeeting.getStatus())
                .datetime(originalMeeting.getDatetime())
                .build();

        // when: 총회 정보를 수정하면
        MeetingDto updatedMeeting = meetingService.updateMeeting(updateInfo);

        // then: 정보가 성공적으로 수정되어야 한다.
        assertThat(updatedMeeting.getId()).isEqualTo(originalMeeting.getId());
        assertThat(updatedMeeting.getTitle()).isEqualTo("수정된 총회 제목!");
        assertThat(updatedMeeting.getLocation()).isEqualTo("온라인 (Zoom)");
        assertThat(updatedMeeting.getIsOffline()).isFalse();
    }

    @Test
    @DisplayName("총회 삭제(Delete) 테스트")
    void deleteMeetingTest() {
        // given: 삭제할 총회 생성
        MeetingDto meetingToDelete = meetingService.createMeeting(MeetingDto.builder()
                .title("곧 삭제될 총회")
                .datetime(LocalDateTime.now().plusMonths(1))
                .isOffline(true).isPublic(true).status(MeetingStatus.예정)
                .build());
        Long meetingId = meetingToDelete.getId();

        // when: 해당 총회를 삭제하면
        meetingService.deleteMeeting(meetingId);

        // then: 다시 조회했을 때 예외가 발생해야 한다.
        // 실제 서비스 코드에서 던지는 예외 클래스로 맞춰주세요.
        assertThrows(RuntimeException.class, () -> {
            meetingService.getMeeting(meetingId);
        });
    }

//    @Test
//    @DisplayName("가까운 미래 총회 N개 조회 테스트")
//    void getUpcomingMeetingsTest() {
//        // given: 다양한 시간대의 총회 생성
//        meetingService.createMeeting(MeetingDto.builder().title("과거 총회").datetime(LocalDateTime.now().minusDays(10)).isOffline(true).isPublic(true).status(MeetingStatus.완료).build());
//        meetingService.createMeeting(MeetingDto.builder().title("가장 가까운 미래 총회").datetime(LocalDateTime.now().plusDays(1)).isOffline(true).isPublic(true).status(MeetingStatus.예정).build());
//        meetingService.createMeeting(MeetingDto.builder().title("두 번째 가까운 미래 총회").datetime(LocalDateTime.now().plusDays(5)).isOffline(true).isPublic(true).status(MeetingStatus.예정).build());
//        meetingService.createMeeting(MeetingDto.builder().title("먼 미래 총회").datetime(LocalDateTime.now().plusDays(100)).isOffline(true).isPublic(true).status(MeetingStatus.예정).build());
//
//        // when: 가까운 미래 총회 2개를 조회하면
//        List<MeetingDto> upcomingMeetings = meetingService.getUpcomingMeetings(2);
//
//        // then: 2개의 총회가 조회되고, 날짜 순으로 정렬되어 있어야 한다.
//        assertThat(upcomingMeetings.size()).isEqualTo(2);
//        assertThat(upcomingMeetings.get(0).getTitle()).isEqualTo("가장 가까운 미래 총회");
//        assertThat(upcomingMeetings.get(1).getTitle()).isEqualTo("두 번째 가까운 미래 총회");
//    }
}
