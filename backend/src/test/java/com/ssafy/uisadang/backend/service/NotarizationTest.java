package com.ssafy.uisadang.backend.service; // 패키지 경로는 프로젝트에 맞게 조정

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.NotarizationStatus;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.domain.Notarization;
import com.ssafy.uisadang.backend.dto.NotarizationDto;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import com.ssafy.uisadang.backend.repository.NotarizationRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDateTime; // 임포트 확인
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class NotarizationTest {

    @Autowired
    private NotarizationService notarizationService;

    @Autowired
    private NotarizationRepository notarizationRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private EntityManager em;

    @TempDir
    static Path tempDir;

    private Member member;
    private Meeting meeting;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("file.upload-dir", tempDir::toString);
    }

    @BeforeEach
    void setUp() {
        member = memberRepository.save(Member.builder().name("테스트유저").email("test@example.com").build());
        meeting = meetingRepository.save(Meeting.builder().title("테스트 총회").datetime(LocalDateTime.now()).isOffline(true).isPublic(true).status(MeetingStatus.예정).build());
        em.flush();
        em.clear();
    }

    @Test
    @DisplayName("공증위임장 생성(Create) 테스트")
    void createNotarizationTest() throws IOException {
        NotarizationDto newDto = NotarizationDto.builder()
                .meetingId(meeting.getId())
                .memberId(member.getId())
                .delegatorName("김싸피")
                .shareholderNumber("JUJU-001")
                .build();
        MockMultipartFile file = new MockMultipartFile("file", "test.pdf", "application/pdf", "pdf content".getBytes());

        NotarizationDto createdDto = notarizationService.createNotarization(newDto, file);

        assertNotNull(createdDto.getId());
        assertThat(createdDto.getDelegatorName()).isEqualTo("김싸피");
        assertThat(createdDto.getStatus()).isEqualTo(NotarizationStatus.제출);
        assertThat(createdDto.getFileName()).isEqualTo("test.pdf");
    }

    @Test
    @DisplayName("ID로 공증위임장 조회(Read) 테스트")
    void getNotarizationByIdTest() {
        // given: 테스트용 공증위임장을 미리 저장 (createdAt, updatedAt 추가)
        Notarization savedNotarization = notarizationRepository.save(Notarization.builder()
                .member(member)
                .meeting(meeting)
                .delegatorName("이싸피")
                .shareholderNumber("JUJU-002")
                .filePath(tempDir.resolve("dummy.txt").toString())
                .status(NotarizationStatus.제출)
                .createdAt(LocalDateTime.now()) // <<< 수정된 부분
                .updatedAt(LocalDateTime.now()) // <<< 수정된 부분
                .build());
        Long notarizationId = savedNotarization.getId();

        NotarizationDto foundDto = notarizationService.getNotarizationById(notarizationId);

        assertThat(foundDto.getId()).isEqualTo(notarizationId);
        assertThat(foundDto.getDelegatorName()).isEqualTo("이싸피");
    }

    @Test
    @DisplayName("총회 ID로 목록 조회 테스트")
    void getNotarizationsByMeetingIdTest() {
        // given: 위임장을 미리 저장 (createdAt, updatedAt 추가)
        notarizationRepository.save(Notarization.builder().member(member).meeting(meeting).filePath("path1").status(NotarizationStatus.제출).createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build());
        notarizationRepository.save(Notarization.builder().member(member).meeting(meeting).filePath("path2").status(NotarizationStatus.제출).createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build());

        List<NotarizationDto> dtoList = notarizationService.getNotarizationsByMeetingId(meeting.getId());

        assertThat(dtoList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("공증위임장 상태 '승인'으로 변경(Update) 테스트")
    void approveNotarizationTest() {
        // given: 위임장을 미리 저장 (createdAt, updatedAt 추가)
        Notarization savedNotarization = notarizationRepository.save(Notarization.builder()
                .member(member).meeting(meeting).filePath("path_approve").status(NotarizationStatus.제출)
                .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build()); // <<< 수정된 부분
        Long notarizationId = savedNotarization.getId();

        NotarizationDto updatedDto = notarizationService.approveNotarization(notarizationId);

        assertThat(updatedDto.getStatus()).isEqualTo(NotarizationStatus.승인);
        assertNotNull(updatedDto.getApprovedAt());
        assertNull(updatedDto.getRejectionReason());
    }

    @Test
    @DisplayName("공증위임장 상태 '반려'로 변경(Update) 테스트")
    void rejectNotarizationTest() {
        // given: 위임장을 미리 저장 (createdAt, updatedAt 추가)
        Notarization savedNotarization = notarizationRepository.save(Notarization.builder()
                .member(member).meeting(meeting).filePath("path_reject").status(NotarizationStatus.제출)
                .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build()); // <<< 수정된 부분
        Long notarizationId = savedNotarization.getId();
        String reason = "서명 누락";

        NotarizationDto updatedDto = notarizationService.rejectNotarization(notarizationId, reason);

        assertThat(updatedDto.getStatus()).isEqualTo(NotarizationStatus.반려);
        assertThat(updatedDto.getRejectionReason()).isEqualTo(reason);
        assertNull(updatedDto.getApprovedAt());
    }

    @Test
    @DisplayName("공증위임장 삭제(Delete) 테스트")
    void deleteNotarizationTest() throws IOException {
        // given: 삭제할 위임장을 미리 저장 (createdAt, updatedAt 추가)
        Notarization savedNotarization = notarizationRepository.save(Notarization.builder()
                .member(member).meeting(meeting).filePath(tempDir.resolve("delete_me.txt").toString()).status(NotarizationStatus.제출)
                .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now()).build()); // <<< 수정된 부분
        Long notarizationId = savedNotarization.getId();

        notarizationService.deleteNotarization(notarizationId);
        em.flush();

        Optional<Notarization> result = notarizationRepository.findById(notarizationId);
        assertTrue(result.isEmpty());
    }
}
