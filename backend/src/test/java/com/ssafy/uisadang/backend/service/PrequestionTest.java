package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.PrequestionStatus; // Enum 임포트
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

    @Autowired
    private MeetingService meetingService;
    @Autowired
    private MemberRepository memberRepository;

    private MeetingDto testMeeting;
    private Member testSubmitter;

    @BeforeEach
    void setUp() {
        // 테스트용 사용자(제출자) 생성
        testSubmitter = memberRepository.save(Member.builder()
                .email("test.submitter@example.com")
                .name("테스트제출자")
                .build());

        // 테스트용 총회 생성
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
    @DisplayName("성공: 사전 질문 생성 시 기본 상태는 '대기'로 설정된다")
    void createPrequestionTest() {
        // given: 새로운 사전 질문 정보
        PrequestionDto newDto = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("QUESTIONER-001")
                .questionTitle("경영 실적 관련 질문")
                .questionContent("최근 분기 실적에 대해 상세한 설명을 부탁드립니다.")
                .fileName("qna_attachment.pdf")
                .filePath("/uploads/prequestion/qna_attachment.pdf")
                .build();

        // when: 사전 질문 정보를 생성하면
        PrequestionDto createdDto = prequestionService.createPrequestion(newDto, testSubmitter.getId());

        // then: 정보가 올바르게 저장되고, 상태는 '대기'여야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getSubmitterId()).isEqualTo(testSubmitter.getId());
        assertThat(createdDto.getQuestionTitle()).isEqualTo("경영 실적 관련 질문");
        // [검증 추가] 상태 검증
        assertThat(createdDto.getStatus()).isEqualTo(PrequestionStatus.대기);
        assertThat(createdDto.getRejectReason()).isNull();
    }
    
    @Test
    @DisplayName("성공: 사전 질문 상태를 승인 또는 반려로 변경할 수 있다")
    void updatePrequestionStatusTest() {
        // given: '대기' 상태의 사전 질문을 하나 생성
        PrequestionDto createdDto = createDummyPrequestion("STATUS-TEST-001");
        Long prequestionId = createdDto.getId();
        assertThat(createdDto.getStatus()).isEqualTo(PrequestionStatus.대기);

        // --- 1. '대기' -> '승인'으로 변경 ---
        // when: 상태를 '승인'으로 변경하면
        PrequestionDto approvedDto = prequestionService.updatePrequestionStatus(prequestionId, PrequestionStatus.승인, null);

        // then: 상태는 '승인'이 되고 반려 사유는 null이어야 한다.
        assertThat(approvedDto.getStatus()).isEqualTo(PrequestionStatus.승인);
        assertThat(approvedDto.getRejectReason()).isNull();

        // --- 2. '승인' -> '반려'로 변경 ---
        // when: 상태를 '반려'로 변경하고 반려 사유를 입력하면
        String reason = "질의 내용이 명확하지 않음";
        PrequestionDto rejectedDto = prequestionService.updatePrequestionStatus(prequestionId, PrequestionStatus.반려, reason);

        // then: 상태는 '반려'가 되고 입력한 반려 사유가 저장되어야 한다.
        assertThat(rejectedDto.getStatus()).isEqualTo(PrequestionStatus.반려);
        assertThat(rejectedDto.getRejectReason()).isEqualTo(reason);

        // --- 3. '반려' -> 다시 '승인'으로 변경 ---
        // when: 다시 '승인'으로 변경하면
        PrequestionDto reApprovedDto = prequestionService.updatePrequestionStatus(prequestionId, PrequestionStatus.승인, null);

        // then: 상태는 '승인'이 되고 기존의 반려 사유는 삭제(null)되어야 한다.
        assertThat(reApprovedDto.getStatus()).isEqualTo(PrequestionStatus.승인);
        assertThat(reApprovedDto.getRejectReason()).isNull();
    }

    @Test
    @DisplayName("성공: 제출자 ID로 사전 질문 목록 조회")
    void getPrequestionsBySubmitterIdTest() { // [오타 수정] getPquestions -> getPrequestions
        // given: 현재 테스트 사용자로 2개의 질문 정보를 생성
        createDummyPrequestion("QUESTIONER-002");
        createDummyPrequestion("QUESTIONER-003");

        // when: 제출자 ID로 질문 목록을 조회하면
        // [오타 수정] getPquestionsBy... -> getPrequestionsBy...
        List<PrequestionDto> foundList = prequestionService.getPrequestionsBySubmitterId(testSubmitter.getId());

        // then: 정확히 2개의 질문 정보만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 질문의 작성자가 삭제를 요청하면 질문이 정상적으로 삭제된다")
    void deletePrequestionTest_Success_When_Owner_Deletes() {
        // given: 삭제할 질문 정보를 미리 생성
        PrequestionDto createdDto = createDummyPrequestion("QUESTIONER-004");
        Long idToDelete = createdDto.getId();
        Long ownerId = createdDto.getSubmitterId();

        // when: 질문의 작성자가 해당 정보 삭제를 요청하면
        prequestionService.deletePrequestion(idToDelete, ownerId);

        // then: 다시 조회했을 때 질문을 찾을 수 없다는 예외가 발생해야 한다.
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
            prequestionService.createPrequestion(dto, testSubmitter.getId());
        });
    }

    private PrequestionDto createDummyPrequestion(String jujuNum) {
        PrequestionDto dtoToCreate = PrequestionDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum(jujuNum)
                .questionTitle("Dummy Title for " + jujuNum)
                .questionContent("Dummy Content")
                .build();
        return prequestionService.createPrequestion(dtoToCreate, testSubmitter.getId());
    }
}
