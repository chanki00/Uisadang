package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.ProposalDto;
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
public class ProposalTest {

    @Autowired
    private ProposalService proposalService;

    // --- 테스트 데이터 생성을 위한 의존성 주입 ---
    @Autowired
    private MeetingService meetingService;
    @Autowired
    private MemberRepository memberRepository;

    // 각 테스트에서 공통으로 사용할 데이터
    private MeetingDto testMeeting;
    private Member testProposer;

    @BeforeEach
    void setUp() {
        // 1. 테스트용 사용자(제안자)를 먼저 생성합니다.
        testProposer = memberRepository.save(Member.builder()
                .email("test.proposer@example.com")
                .name("테스트제안자")
                // ... 기타 Member 엔티티의 필수 필드들을 여기에 추가 ...
                .build());

        // 2. 생성된 사용자를 'host'로 하여 테스트용 총회를 생성합니다.
        MeetingDto meetingDto = MeetingDto.builder()
                .title("주주 제안 테스트용 총회")
                .hostId(testProposer.getId())
                .datetime(LocalDateTime.now().plusDays(40))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build();
        testMeeting = meetingService.createMeeting(meetingDto);
    }

    @Test
    @DisplayName("성공: 주주 제안 정보 생성")
    void createProposalTest() {
        // given: 새로운 주주 제안 정보 (파일 경로 포함)
        ProposalDto newDto = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("PROPOSER-001")
                .proposalTitle("신규 이사 선임 제안")
                .proposalSummary("전문성을 갖춘 신규 이사 선임이 필요합니다.")
                .fileName("proposal_doc.pdf")
                .filePath("/uploads/proposal/proposal_doc.pdf")
                .build();

        // when: 주주 제안 정보를 생성하면 (MultipartFile 인자 제거)
        ProposalDto createdDto = proposalService.createProposal(newDto, testProposer.getId());

        // then: ID가 발급되고, 모든 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getProposerId()).isEqualTo(testProposer.getId());
        assertThat(createdDto.getProposalTitle()).isEqualTo("신규 이사 선임 제안");
        assertThat(createdDto.getFilePath()).isEqualTo("/uploads/proposal/proposal_doc.pdf");
    }

    @Test
    @DisplayName("성공: 제안자 ID로 주주 제안 목록 조회")
    void getProposalsByProposerIdTest() {
        // given: 현재 테스트 사용자로 2개의 제안 정보를 생성
        createDummyProposal("PROPOSER-002");
        createDummyProposal("PROPOSER-003");

        // when: 제안자 ID로 제안 목록을 조회하면
        List<ProposalDto> foundList = proposalService.getProposalsByProposerId(testProposer.getId());

        // then: 정확히 2개의 제안 정보만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 제안의 작성자가 삭제를 요청하면 제안이 정상적으로 삭제된다")
    void deleteProposalTest_Success_When_Owner_Deletes() { // 테스트 이름 명확화
        // given: 삭제할 제안 정보를 미리 생성
        ProposalDto createdDto = createDummyProposal("PROPOSER-004");
        Long idToDelete = createdDto.getId();
        Long ownerId = createdDto.getProposerId(); // 1. 이 제안의 작성자 ID를 가져옵니다.

        // when: 제안의 작성자가 해당 정보 삭제를 요청하면
        proposalService.deleteProposal(idToDelete, ownerId); // 2. 작성자 ID를 함께 전달합니다.

        // then: 다시 조회했을 때 제안을 찾을 수 없다는 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            proposalService.getProposalById(idToDelete);
        });
    }


    @Test
    @DisplayName("실패: 존재하지 않는 총회 ID로 제안 정보 생성 시 예외 발생")
    void createProposal_WithNonExistentMeeting_ShouldThrowException() {
        // given: 존재하지 않는 총회 ID를 사용한 제안 정보
        Long nonExistentMeetingId = 9999L;
        ProposalDto dto = ProposalDto.builder()
                .meetingId(nonExistentMeetingId)
                .jujuNum("FAIL-CASE-01")
                .proposalTitle("실패 테스트 제안")
                .build();

        // when & then: 제안 정보 생성 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            // 서비스 호출 시그니처를 올바르게 수정
            proposalService.createProposal(dto, testProposer.getId());
        });
    }

    // --- 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드 (수정됨) ---
    private ProposalDto createDummyProposal(String jujuNum) {
        ProposalDto dtoToCreate = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum(jujuNum)
                .proposalTitle("Dummy Title for " + jujuNum)
                .proposalSummary("Dummy Summary")
                .build();

        // createProposal 호출 시 더 이상 파일 객체를 전달하지 않음
        return proposalService.createProposal(dtoToCreate, testProposer.getId());
    }
}
