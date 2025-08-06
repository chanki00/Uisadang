package com.ssafy.uisadang.backend.service.proposal;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.ProposalDto;
import com.ssafy.uisadang.backend.service.MeetingService;
import com.ssafy.uisadang.backend.service.ProposalService;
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
public class ProposalTest {

    @Autowired
    private ProposalService proposalService;

    // --- 테스트 데이터 생성을 위한 사전 준비 ---
    @Autowired
    private MeetingService meetingService;

    private MeetingDto testMeeting;
    private MultipartFile testFile;
    @BeforeEach
    void setUp() {
        // 1. 테스트용 총회 생성
        testMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("주주 제안 테스트용 총회")
                .datetime(LocalDateTime.now().plusDays(40))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정) // <<-- 이 줄을 추가하여 문제를 해결합니다.
                .build());

        // 2. 테스트용 파일 모킹 (이하 동일)
        testFile = new MockMultipartFile(
                "file",
                "proposal.pdf",
                "application/pdf",
                "This is a test proposal file.".getBytes()
        );
    }


    @Test
    @DisplayName("성공: 주주 제안 생성 (파일 업로드 포함)")
    void createProposalTest() throws IOException {
        // given: 새로운 주주 제안 정보
        ProposalDto newProposalDto = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("PROPOSER-001")
                .proposalTitle("신규 이사 선임 제안")
                .proposalSummary("전문성을 갖춘 신규 이사 선임이 필요합니다.")
                .build();

        // when: 주주 제안을 생성하면
        ProposalDto createdDto = proposalService.createProposal(newProposalDto, testFile);

        // then: ID가 발급되고, 파일 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getJujuNum()).isEqualTo("PROPOSER-001");
        assertThat(createdDto.getFileName()).isEqualTo("proposal.pdf"); // 원본 파일명 확인
        assertNotNull(createdDto.getFilePath()); // 파일 경로가 저장되었는지 확인

        // 실제 파일이 저장되었는지도 확인
        assertTrue(Files.exists(Paths.get(createdDto.getFilePath())));
    }

    @Test
    @DisplayName("성공: ID로 주주 제안 조회")
    void getProposalByIdTest() throws IOException {
        // given: 조회할 주주 제안을 미리 생성
        ProposalDto createdDto = createDummyProposal("PROPOSER-002");
        Long proposalId = createdDto.getId();

        // when: 해당 ID로 제안을 조회하면
        ProposalDto foundDto = proposalService.getProposalById(proposalId);

        // then: 정보가 정확히 조회되어야 한다.
        assertNotNull(foundDto);
        assertThat(foundDto.getId()).isEqualTo(proposalId);
        assertThat(foundDto.getJujuNum()).isEqualTo("PROPOSER-002");
    }

    @Test
    @DisplayName("성공: 총회 ID로 주주 제안 목록 조회")
    void getProposalsByMeetingIdTest() throws IOException {
        // given: 테스트 총회에 2개의 제안을 미리 생성
        createDummyProposal("PROPOSER-003");
        createDummyProposal("PROPOSER-004");

        // 다른 총회를 만들어 이 총회에는 영향을 주지 않아야 함을 확인
        // --- 이 부분을 수정합니다 ---
        MeetingDto otherMeeting = meetingService.createMeeting(MeetingDto.builder()
                .title("다른 총회")
                .datetime(LocalDateTime.now().plusDays(10)) // 필수 필드 추가
                .isOffline(false)                           // 필수 필드 추가
                .isPublic(false)                            // 필수 필드 추가
                .status(MeetingStatus.예정)                  // << 가장 중요한 필수 필드 추가
                .build());

        proposalService.createProposal(ProposalDto.builder()
                .meetingId(otherMeeting.getId()).jujuNum("OTHER-PROPOSER").proposalTitle("다른 제안").build(), testFile);

        // when: 테스트 총회 ID로 제안 목록을 조회하면
        List<ProposalDto> foundList = proposalService.getProposalsByMeetingId(testMeeting.getId());

        // then: 정확히 2개의 제안만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }
    @Test
    @DisplayName("성공: 주주 제안 및 관련 파일 삭제")
    void deleteProposalTest() throws IOException {
        // given: 삭제할 제안을 미리 생성
        ProposalDto createdDto = createDummyProposal("PROPOSER-005");
        Long proposalId = createdDto.getId();
        Path filePath = Paths.get(createdDto.getFilePath());

        // when: 해당 제안을 삭제하면
        proposalService.deleteProposal(proposalId);

        // then: DB에서 데이터가 삭제되고, 실제 파일도 삭제되어야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            proposalService.getProposalById(proposalId);
        });
        assertFalse(Files.exists(filePath));
    }

    @Test
    @DisplayName("실패: 제안 생성 시 파일이 없으면 예외 발생")
    void createProposal_withoutFile_ShouldThrowException() {
        // given: 파일이 null인 경우
        ProposalDto dto = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum("FAIL-CASE-01")
                .build();

        // when & then: IllegalArgumentException 예외가 발생해야 한다.
        assertThrows(IllegalArgumentException.class, () -> {
            proposalService.createProposal(dto, null);
        });
    }

    // 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드
    private ProposalDto createDummyProposal(String jujuNum) throws IOException {
        ProposalDto dto = ProposalDto.builder()
                .meetingId(testMeeting.getId())
                .jujuNum(jujuNum)
                .proposalTitle("Dummy Title")
                .proposalSummary("Dummy Summary")
                .build();
        return proposalService.createProposal(dto, testFile);
    }
}
