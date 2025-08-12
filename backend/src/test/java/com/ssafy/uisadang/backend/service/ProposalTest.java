package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.ProposalStatus; // ProposalStatus enum 임포트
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

    @Autowired
    private MeetingService meetingService;
    @Autowired
    private MemberRepository memberRepository;

    private MeetingDto testMeeting;
    private Member testProposer;

    @BeforeEach
    void setUp() {
        // 테스트용 사용자(제안자) 생성
        testProposer = memberRepository.save(Member.builder()
                .email("test.proposer@example.com")
                .name("테스트제안자")
                .build());

        // 테스트용 총회 생성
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
    @DisplayName("성공: 주주 제안 정보 생성 시 기본 상태는 '대기'로 설정된다")
    void createProposalTest() {
        // given: 새로운 주주 제안 정보
        ProposalDto newDto = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("PROPOSER-001")
                .proposalTitle("신규 이사 선임 제안")
                .proposalSummary("전문성을 갖춘 신규 이사 선임이 필요합니다.")
                .fileName("proposal_doc.pdf")
                .filePath("/uploads/proposal/proposal_doc.pdf")
                .build();

        // when: 주주 제안 정보를 생성하면
        ProposalDto createdDto = proposalService.createProposal(newDto, testProposer.getId());

        // then: ID가 발급되고, 정보가 올바르게 저장되며, 상태가 '대기'여야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getProposerId()).isEqualTo(testProposer.getId());
        assertThat(createdDto.getProposalTitle()).isEqualTo("신규 이사 선임 제안");
        assertThat(createdDto.getFilePath()).isEqualTo("/uploads/proposal/proposal_doc.pdf");
        // [검증 추가] 상태 검증
        assertThat(createdDto.getStatus()).isEqualTo(ProposalStatus.대기);
        assertThat(createdDto.getRejectReason()).isNull();
    }

    // --- [신규] 제안 상태 변경 테스트 ---
    @Test
    @DisplayName("성공: 제안 상태를 승인 또는 반려로 변경할 수 있다")
    void updateProposalStatusTest() {
        // given: '대기' 상태의 제안을 하나 생성
        ProposalDto createdDto = createDummyProposal("STATUS-TEST-001");
        Long proposalId = createdDto.getId();
        assertThat(createdDto.getStatus()).isEqualTo(ProposalStatus.대기);

        // --- 1. '대기' -> '승인'으로 변경 ---
        // when: 상태를 '승인'으로 변경하면
        ProposalDto approvedDto = proposalService.updateProposalStatus(proposalId, ProposalStatus.승인, null);

        // then: 상태는 '승인'이 되고 반려 사유는 null이어야 한다.
        assertThat(approvedDto.getStatus()).isEqualTo(ProposalStatus.승인);
        assertThat(approvedDto.getRejectReason()).isNull();

        // --- 2. '승인' -> '반려'로 변경 ---
        // when: 상태를 '반려'로 변경하고 반려 사유를 입력하면
        String reason = "요건 미충족";
        ProposalDto rejectedDto = proposalService.updateProposalStatus(proposalId, ProposalStatus.반려, reason);

        // then: 상태는 '반려'가 되고 입력한 반려 사유가 저장되어야 한다.
        assertThat(rejectedDto.getStatus()).isEqualTo(ProposalStatus.반려);
        assertThat(rejectedDto.getRejectReason()).isEqualTo(reason);

        // --- 3. '반려' -> 다시 '승인'으로 변경 ---
        // when: 다시 '승인'으로 변경하면
        ProposalDto reApprovedDto = proposalService.updateProposalStatus(proposalId, ProposalStatus.승인, null);

        // then: 상태는 '승인'이 되고 기존의 반려 사유는 삭제(null)되어야 한다.
        assertThat(reApprovedDto.getStatus()).isEqualTo(ProposalStatus.승인);
        assertThat(reApprovedDto.getRejectReason()).isNull();
    }


    @Test
    @DisplayName("성공: 제안자 ID로 주주 제안 목록 조회")
    void getProposalsByProposerIdTest() {
        // given
        createDummyProposal("PROPOSER-002");
        createDummyProposal("PROPOSER-003");

        // when
        List<ProposalDto> foundList = proposalService.getProposalsByProposerId(testProposer.getId());

        // then
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 제안의 작성자가 삭제를 요청하면 제안이 정상적으로 삭제된다")
    void deleteProposalTest_Success_When_Owner_Deletes() {
        // given
        ProposalDto createdDto = createDummyProposal("PROPOSER-004");
        Long idToDelete = createdDto.getId();
        Long ownerId = createdDto.getProposerId();

        // when
        proposalService.deleteProposal(idToDelete, ownerId);

        // then
        assertThrows(EntityNotFoundException.class, () -> {
            proposalService.getProposalById(idToDelete);
        });
    }

    @Test
    @DisplayName("실패: 존재하지 않는 총회 ID로 제안 정보 생성 시 예외 발생")
    void createProposal_WithNonExistentMeeting_ShouldThrowException() {
        // given
        Long nonExistentMeetingId = 9999L;
        ProposalDto dto = ProposalDto.builder()
                .meetingId(nonExistentMeetingId)
                .jujuNum("FAIL-CASE-01")
                .proposalTitle("실패 테스트 제안")
                .build();

        // when & then
        assertThrows(EntityNotFoundException.class, () -> {
            proposalService.createProposal(dto, testProposer.getId());
        });
    }

    private ProposalDto createDummyProposal(String jujuNum) {
        ProposalDto dtoToCreate = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum(jujuNum)
                .proposalTitle("Dummy Title for " + jujuNum)
                .proposalSummary("Dummy Summary")
                .build();
        return proposalService.createProposal(dtoToCreate, testProposer.getId());
    }
}
