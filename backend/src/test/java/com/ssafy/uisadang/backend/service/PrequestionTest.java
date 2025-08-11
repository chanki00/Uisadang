package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.PrequestionDto;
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
public class PrequestionTest {

    @Autowired
    private PrequestionService prequestionService;

    // --- 테스트 데이터 생성을 위한 의존성 주입 ---
    @Autowired
    private MeetingService meetingService;
    @Autowired
    private MemberRepository memberRepository;

    // 각 테스트에서 공통으로 사용할 데이터
    private MeetingDto testMeeting;
    private Member testSubmitter;

    @BeforeEach
    void setUp() {
        // 1. 테스트용 사용자(제출자)를 먼저 생성합니다.
        testSubmitter = memberRepository.save(Member.builder()
                .email("test.submitter@example.com")
                .name("테스트제출자")
                // ... 기타 Member 엔티티의 필수 필드들을 여기에 추가 ...
                .build());

        // 2. 생성된 사용자를 'host'로 하여 테스트용 총회를 생성합니다.
        MeetingDto meetingDto = MeetingDto.builder()
                .title("사전 질문 테스트용 총회")
                .hostId(testSubmitter.getId())
                .datetime(LocalDateTime.now().plusDays(50))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build();
        testMeeting = meetingService.createMeeting(meetingDto);
    }

    @Test
    @DisplayName("성공: 사전 질문 정보 생성")
    void createPrequestionTest() {
        // given: 새로운 사전 질문 정보 (파일 경로 포함)
        PrequestionDto newDto = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("QUESTIONER-001")
                .questionTitle("경영 실적 관련 질문")
                .questionContent("최근 분기 실적에 대해 상세한 설명을 부탁드립니다.")
                .fileName("qna_attachment.pdf")
                .filePath("/uploads/prequestion/qna_attachment.pdf")
                .build();

        // when: 사전 질문 정보를 생성하면 (MultipartFile 인자 제거)
        PrequestionDto createdDto = prequestionService.createPrequestion(newDto, testSubmitter.getId());

        // then: ID가 발급되고, 모든 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getSubmitterId()).isEqualTo(testSubmitter.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("QUESTIONER-001");
        assertThat(createdDto.getFilePath()).isEqualTo("/uploads/prequestion/qna_attachment.pdf");
    }

    @Test
    @DisplayName("성공: 제출자 ID로 사전 질문 목록 조회")
    void getPquestionsBySubmitterIdTest() {
        // given: 현재 테스트 사용자로 2개의 질문 정보를 생성
        createDummyPrequestion("QUESTIONER-002");
        createDummyPrequestion("QUESTIONER-003");

        // when: 제출자 ID로 질문 목록을 조회하면
        List<PrequestionDto> foundList = prequestionService.getPquestionsBySubmitterId(testSubmitter.getId());

        // then: 정확히 2개의 질문 정보만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 질문의 작성자가 삭제를 요청하면 질문이 정상적으로 삭제된다")
    void deletePrequestionTest_Success_When_Owner_Deletes() { // 1. 테스트 이름 명확화
        // given: 삭제할 질문 정보를 미리 생성
        PrequestionDto createdDto = createDummyPrequestion("QUESTIONER-004");
        Long idToDelete = createdDto.getId();
        Long ownerId = createdDto.getSubmitterId(); // 2. 이 질문의 작성자 ID를 가져옵니다.

        // when: 질문의 작성자가 해당 정보 삭제를 요청하면
        prequestionService.deletePrequestion(idToDelete, ownerId); // 3. 작성자 ID를 함께 전달합니다.

        // then: 다시 조회했을 때 질문을 찾을 수 없다는 예외가 발생해야 한다.
        // getPrequestionById도 권한 확인 로직이 추가되었으므로, ownerId를 함께 넘겨줍니다.
        assertThrows(EntityNotFoundException.class, () -> {
            prequestionService.getPrequestionById(idToDelete);
        });
    }


    @Test
    @DisplayName("실패: 존재하지 않는 총회 ID로 질문 정보 생성 시 예외 발생")
    void createPrequestion_WithNonExistentMeeting_ShouldThrowException() {
        // given: 존재하지 않는 총회 ID를 사용한 질문 정보
        Long nonExistentMeetingId = 9999L;
        PrequestionDto dto = PrequestionDto.builder()
                .meetingId(nonExistentMeetingId)
                .jujuNum("FAIL-CASE-01")
                .questionTitle("실패 테스트 질문")
                .build();

        // when & then: 질문 정보 생성 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            // 서비스 호출 시그니처를 올바르게 수정
            prequestionService.createPrequestion(dto, testSubmitter.getId());
        });
    }

    // --- 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드 (수정됨) ---
    private PrequestionDto createDummyPrequestion(String jujuNum) {
        PrequestionDto dtoToCreate = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum(jujuNum)
                .questionTitle("Dummy Title for " + jujuNum)
                .questionContent("Dummy Content")
                .build();

        // createPrequestion 호출 시 더 이상 파일 객체를 전달하지 않음
        return prequestionService.createPrequestion(dtoToCreate, testSubmitter.getId());
    }
}
