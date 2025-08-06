package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.PrequestionDto;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional // 각 테스트 후 데이터베이스 롤백
public class PrequestionTest {

    @Autowired
    private PrequestionService prequestionService;

    // --- 테스트 데이터 생성을 위한 사전 준비 ---
    @Autowired
    private MeetingService meetingService;

    private MeetingDto testMeeting;
    private MultipartFile testFile;

    @BeforeEach
    void setUp() {
        // 1. 테스트용 총회 생성
        testMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("사전 질문 테스트용 총회")
                .datetime(LocalDateTime.now().plusDays(50))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정) // 필수 필드 설정
                .build());

        // 2. 테스트용 파일 모킹
        testFile = new MockMultipartFile(
                "file",                         // 파라미터 이름
                "question_attachment.pdf",      // 원본 파일명
                "application/pdf",              // 파일 타입
                "This is a test question file.".getBytes() // 파일 내용
        );
    }

    @Test
    @DisplayName("성공: 사전 질문 생성 (파일 업로드 포함)")
    void createPrequestionTest() throws IOException {
        // given: 새로운 사전 질문 정보
        PrequestionDto newPrequestionDto = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("QUESTIONER-001")
                .questionTitle("경영 실적 관련 질문")
                .questionContent("최근 분기 실적에 대해 상세한 설명을 부탁드립니다.")
                .build();

        // when: 사전 질문을 생성하면
        PrequestionDto createdDto = prequestionService.createPrequestion(newPrequestionDto, testFile);

        // then: ID가 발급되고, 파일 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("QUESTIONER-001");
        assertThat(createdDto.getFileName()).isEqualTo("question_attachment.pdf");
        assertNotNull(createdDto.getFilePath());
        assertTrue(Files.exists(Paths.get(createdDto.getFilePath())));
    }

    @Test
    @DisplayName("성공: ID로 사전 질문 조회")
    void getPrequestionByIdTest() throws IOException {
        // given: 조회할 사전 질문을 미리 생성
        PrequestionDto createdDto = createDummyPrequestion("QUESTIONER-002");
        Long prequestionId = createdDto.getId();

        // when: 해당 ID로 질문을 조회하면
        PrequestionDto foundDto = prequestionService.getPrequestionById(prequestionId);

        // then: 정보가 정확히 조회되어야 한다.
        assertNotNull(foundDto);
        assertThat(foundDto.getId()).isEqualTo(prequestionId);
        assertThat(foundDto.getJujuNum()).isEqualTo("QUESTIONER-002");
    }

    @Test
    @DisplayName("성공: 총회 ID로 사전 질문 목록 조회")
    void getPquestionsByMeetingIdTest() throws IOException {
        // given: 테스트 총회에 2개의 질문을 미리 생성
        createDummyPrequestion("QUESTIONER-003");
        createDummyPrequestion("QUESTIONER-004");

        // 다른 총회를 만들어 이 총회에는 영향을 주지 않아야 함을 확인
        MeetingDto otherMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("다른 총회")
                .status(MeetingStatus.예정)
                .datetime(LocalDateTime.now().plusDays(1))
                .isOffline(true)
                .isPublic(true)
                .build());
        prequestionService.createPrequestion(PrequestionDto.builder()
                .meetingId(otherMeeting.getId()).jujuNum("OTHER-QUESTIONER").questionTitle("다른 질문").build(), testFile);

        // when: 테스트 총회 ID로 질문 목록을 조회하면
        List<PrequestionDto> foundList = prequestionService.getPquestionsByMeetingId(testMeeting.getId());

        // then: 정확히 2개의 질문만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 사전 질문 및 관련 파일 삭제")
    void deletePrequestionTest() throws IOException {
        // given: 삭제할 질문을 미리 생성
        PrequestionDto createdDto = createDummyPrequestion("QUESTIONER-005");
        Long prequestionId = createdDto.getId();
        Path filePath = Paths.get(createdDto.getFilePath());

        // when: 해당 질문을 삭제하면
        prequestionService.deletePrequestion(prequestionId);

        // then: DB에서 데이터가 삭제되고, 실제 파일도 삭제되어야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            prequestionService.getPrequestionById(prequestionId);
        });
        assertFalse(Files.exists(filePath));
    }

    @Test
    @DisplayName("실패: 질문 생성 시 파일이 없으면 예외 발생")
    void createPrequestion_withoutFile_ShouldThrowException() {
        // given: 파일이 null인 경우
        PrequestionDto dto = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("FAIL-CASE-01")
                .build();

        // when & then: IllegalArgumentException 예외가 발생해야 한다.
        assertThrows(IllegalArgumentException.class, () -> {
            prequestionService.createPrequestion(dto, null);
        });
    }

    // 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드
    private PrequestionDto createDummyPrequestion(String jujuNum) throws IOException {
        PrequestionDto dto = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum(jujuNum)
                .questionTitle("Dummy Title")
                .questionContent("Dummy Content")
                .build();
        return prequestionService.createPrequestion(dto, testFile);
    }
}
