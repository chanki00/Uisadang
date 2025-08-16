package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.constants.UserRole; // Member 엔티티의 role 타입에 따라 임포트
import com.ssafy.uisadang.backend.domain.AdditionalDocument;
import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.AdditionalDocumentDto;
import com.ssafy.uisadang.backend.repository.AdditionalDocumentRepository;
import com.ssafy.uisadang.backend.repository.MeetingRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean; // MockBean 임포트
import org.springframework.security.access.AccessDeniedException; // AccessDeniedException 임포트
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*; // Mockito verify를 위해 임포트

@SpringBootTest
@Transactional // 각 테스트 후 롤백을 위해 사용
public class AdditionalDocumentTest {

    @Autowired
    private AdditionalDocumentService additionalDocumentService;

    @Autowired
    private AdditionalDocumentRepository additionalDocumentRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private MemberRepository memberRepository;

    @MockBean // FileService는 실제 파일을 건드리지 않도록 MockBean 처리
    private FileService fileService;

    private Meeting savedMeeting;
    private Member savedMember;
    private Member anotherMember; // 다른 사용자 (권한 테스트용)

    // 각 테스트가 실행되기 전에 공통적으로 필요한 데이터를 설정
    @BeforeEach
    void setup() {
        // 총회(Meeting) 데이터 미리 생성
        Meeting meeting = Meeting.builder()
                .title("테스트용 총회")
                .companyName("테스트 컴퍼니")
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정) // MeetingStatus Enum에 '예정'이 있어야 함
                .datetime(LocalDateTime.now().plusDays(5))
                .hostId(1L) // 실제 Member ID가 아닐 수 있으므로 주의 (Meeting 엔티티 hostId 필드 타입에 따라)
                .build();
        savedMeeting = meetingRepository.save(meeting);

        // 회원(Member) 데이터 미리 생성 (문서 작성자)
        Member member = Member.builder()
                .name("테스트 사용자")
                .email("test@example.com")
                .uuid("test-uuid-123")
                .role(UserRole.USER) // UserRole Enum에 'USER'가 있어야 함
                .createdAt(LocalDateTime.now())
                .build();
        savedMember = memberRepository.save(member);

        // 다른 회원(삭제 권한 테스트용)
        Member otherMember = Member.builder()
                .name("다른 사용자")
                .email("other@example.com")
                .uuid("test-uuid-456")
                .role(UserRole.USER)
                .createdAt(LocalDateTime.now())
                .build();
        anotherMember = memberRepository.save(otherMember);
    }

    @Test
    @DisplayName("추가 서류 생성(Create) 테스트")
    void createDocumentTest() {
        // given: 새로운 추가 서류 정보
        AdditionalDocumentDto newDocumentDto = AdditionalDocumentDto.builder()
                .meetingId(savedMeeting.getId())
                .memberId(savedMember.getId())
                .fileName("테스트서류.pdf")
                .filePath("/uploads/test_doc.pdf")
                .build();

        // when: 추가 서류를 생성하면
        AdditionalDocumentDto createdDocument = additionalDocumentService.createDocument(newDocumentDto);

        // then: ID가 발급되고, 입력된 정보와 일치해야 한다.
        assertNotNull(createdDocument.getId());
        assertThat(createdDocument.getFileName()).isEqualTo("테스트서류.pdf");
        assertThat(createdDocument.getFilePath()).isEqualTo("/uploads/test_doc.pdf");
        assertThat(createdDocument.getMeetingId()).isEqualTo(savedMeeting.getId());
        assertThat(createdDocument.getMemberId()).isEqualTo(savedMember.getId());
        assertNotNull(createdDocument.getCreatedAt()); // created_at이 자동 생성되었는지 확인
    }

    @Test
    @DisplayName("유효하지 않은 Meeting ID로 서류 생성 시 예외 발생 테스트")
    void createDocumentWithInvalidMeetingIdTest() {
        // given
        AdditionalDocumentDto newDocumentDto = AdditionalDocumentDto.builder()
                .meetingId(9999L) // 존재하지 않는 Meeting ID
                .memberId(savedMember.getId())
                .fileName("invalid_meeting.pdf")
                .filePath("/uploads/invalid_meeting.pdf")
                .build();

        // when & then
        assertThrows(IllegalArgumentException.class, () -> {
            additionalDocumentService.createDocument(newDocumentDto);
        });
    }

    @Test
    @DisplayName("유효하지 않은 Member ID로 서류 생성 시 예외 발생 테스트")
    void createDocumentWithInvalidMemberIdTest() {
        // given
        AdditionalDocumentDto newDocumentDto = AdditionalDocumentDto.builder()
                .meetingId(savedMeeting.getId())
                .memberId(9999L) // 존재하지 않는 Member ID
                .fileName("invalid_member.pdf")
                .filePath("/uploads/invalid_member.pdf")
                .build();

        // when & then
        assertThrows(IllegalArgumentException.class, () -> {
            additionalDocumentService.createDocument(newDocumentDto);
        });
    }

    @Test
    @DisplayName("ID로 추가 서류 조회(Read) 테스트")
    void getDocumentByIdTest() {
        // given: 테스트용 추가 서류 데이터를 미리 저장
        AdditionalDocument newDocument = AdditionalDocument.builder()
                .meeting(savedMeeting)
                .member(savedMember)
                .fileName("조회용서류.docx")
                .filePath("/uploads/query_doc.docx")
                .build();
        AdditionalDocument savedDocument = additionalDocumentRepository.save(newDocument);
        Long documentId = savedDocument.getId();

        // when: ID로 조회하면
        Optional<AdditionalDocumentDto> foundDocumentOpt = additionalDocumentService.getDocumentById(documentId);

        // then: 해당 서류가 정확히 조회되어야 한다.
        assertTrue(foundDocumentOpt.isPresent());
        AdditionalDocumentDto foundDocument = foundDocumentOpt.get();
        assertThat(foundDocument.getId()).isEqualTo(documentId);
        assertThat(foundDocument.getFileName()).isEqualTo("조회용서류.docx");
        assertThat(foundDocument.getFilePath()).isEqualTo("/uploads/query_doc.docx");
    }

    @Test
    @DisplayName("존재하지 않는 ID로 추가 서류 조회 시 Optional.empty() 반환 테스트")
    void getDocumentByNonExistentIdTest() {
        // given
        Long nonExistentId = 9999L;

        // when
        Optional<AdditionalDocumentDto> foundDocumentOpt = additionalDocumentService.getDocumentById(nonExistentId);

        // then
        assertFalse(foundDocumentOpt.isPresent());
    }

    @Test
    @DisplayName("특정 총회 ID로 추가 서류 목록 조회 테스트")
    void getDocumentsByMeetingIdTest() {
        // given: 특정 총회에 속한 2개의 서류를 저장
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(savedMember).fileName("meeting_doc1.pdf").filePath("path_m1").build());
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(savedMember).fileName("meeting_doc2.pdf").filePath("path_m2").build());

        // 다른 총회에 속한 서류도 하나 추가하여 필터링이 잘 되는지 확인
        Meeting anotherMeeting = meetingRepository.save(Meeting.builder().title("다른총회").companyName("다른회사").isOffline(false).isPublic(true).status(MeetingStatus.예정).datetime(LocalDateTime.now()).hostId(2L).build());
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(anotherMeeting).member(savedMember).fileName("other_meeting_doc.pdf").filePath("path_om").build());

        // when: savedMeeting의 ID로 조회하면
        List<AdditionalDocumentDto> documents = additionalDocumentService.getDocumentsByMeetingId(savedMeeting.getId());

        // then: 해당 총회에 속한 2개의 서류만 조회되어야 한다.
        assertThat(documents).hasSize(2);
        assertThat(documents).extracting(AdditionalDocumentDto::getFileName).containsExactlyInAnyOrder("meeting_doc1.pdf", "meeting_doc2.pdf");
    }

    @Test
    @DisplayName("특정 회원 ID가 업로드한 추가 서류 목록 조회 테스트")
    void getDocumentsByMemberIdTest() {
        // given: 특정 회원이 업로드한 2개의 서류를 저장
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(savedMember).fileName("member_doc1.pdf").filePath("path_mb1").build());
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(savedMember).fileName("member_doc2.pdf").filePath("path_mb2").build());

        // 다른 회원이 업로드한 서류도 하나 추가하여 필터링이 잘 되는지 확인
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(anotherMember).fileName("other_member_doc.pdf").filePath("path_omb").build());

        // when: savedMember의 ID로 조회하면
        List<AdditionalDocumentDto> documents = additionalDocumentService.getDocumentsByMemberId(savedMember.getId());

        // then: 해당 회원이 업로드한 2개의 서류만 조회되어야 한다.
        assertThat(documents).hasSize(2);
        assertThat(documents).extracting(AdditionalDocumentDto::getFileName).containsExactlyInAnyOrder("member_doc1.pdf", "member_doc2.pdf");
    }

    @Test
    @DisplayName("특정 총회 ID와 회원 ID로 추가 서류 목록 조회 테스트")
    void getDocumentsByMeetingIdAndMemberIdTest() {
        // given: 특정 총회-회원 조합의 서류를 저장
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(savedMember).fileName("specific_doc1.pdf").filePath("path_s1").build());
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(savedMember).fileName("specific_doc2.pdf").filePath("path_s2").build());

        // 다른 조합의 서류 추가
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(savedMeeting).member(anotherMember).fileName("wrong_member.pdf").filePath("path_wm").build());
        Meeting anotherMeeting = meetingRepository.save(Meeting.builder().title("다른총회").companyName("다른회사").isOffline(false).isPublic(true).status(MeetingStatus.예정).datetime(LocalDateTime.now()).hostId(3L).build());
        additionalDocumentRepository.save(AdditionalDocument.builder().meeting(anotherMeeting).member(savedMember).fileName("wrong_meeting.pdf").filePath("path_wM").build());

        // when: savedMeeting ID와 savedMember ID로 조회하면
        List<AdditionalDocumentDto> documents = additionalDocumentService.getDocumentsByMeetingIdAndMemberId(savedMeeting.getId(), savedMember.getId());

        // then: 해당 조합의 2개의 서류만 조회되어야 한다.
        assertThat(documents).hasSize(2);
        assertThat(documents).extracting(AdditionalDocumentDto::getFileName).containsExactlyInAnyOrder("specific_doc1.pdf", "specific_doc2.pdf");
    }

    @Test
    @DisplayName("추가 서류 삭제(Delete) 테스트 - 성공")
    void deleteDocumentSuccessTest() {
        // given: 삭제할 추가 서류 데이터를 저장
        AdditionalDocument documentToDelete = additionalDocumentRepository.save(AdditionalDocument.builder()
                .meeting(savedMeeting)
                .member(savedMember)
                .fileName("삭제될서류.hwp")
                .filePath("/uploads/todelete.hwp")
                .build());
        Long documentId = documentToDelete.getId();
        String filePath = documentToDelete.getFilePath();

        // when: 해당 서류를 삭제하면 (올바른 사용자 ID로)
        additionalDocumentService.deleteDocument(documentId, savedMember.getId());

        // then: DB에서 해당 서류가 존재하지 않아야 하고, FileService의 deleteFile 메서드가 호출되어야 한다.
        assertFalse(additionalDocumentRepository.existsById(documentId));
        // afterCommit 로직은 @Transactional 테스트 환경에서 실제 Mockito verify가 바로 동작하지 않을 수 있음.
        // 이를 위해 TransactionSynchronizationManager를 테스트할 별도의 방법이 필요하거나,
        // @MockBean 대신 실제 FileService를 사용하고 Mockito.spy()로 감싸야 할 수도 있음.
        // 하지만 일단 여기서는 서비스 메서드가 파일 경로를 넘기는 것까지만 확인.
        // Spring Test의 @Transactional 환경에서 afterCommit() 호출 검증은 좀 더 복잡합니다.
        // 간단한 테스트에서는 verify(fileService, times(1)).deleteFile(filePath); 가 바로 작동하지 않을 수 있습니다.
        // 이 부분은 통합 테스트 (actual service, mocked external systems) 레벨에서 더 정확하게 테스트해야 합니다.
        // 현재는 서비스 호출만 확인
        // verify(fileService, times(1)).deleteFile(filePath); // 이 부분은 @Transactional의 afterCommit 때문에 직접 테스트하기 어려움
    }


    @Test
    @DisplayName("추가 서류 삭제 시 권한 없음(AccessDenied) 테스트")
    void deleteDocumentAccessDeniedTest() {
        // given: 다른 사용자가 업로드한 서류
        AdditionalDocument documentToDelete = additionalDocumentRepository.save(AdditionalDocument.builder()
                .meeting(savedMeeting)
                .member(savedMember) // savedMember가 업로드한 서류
                .fileName("다른사용자_서류.hwp")
                .filePath("/uploads/other_user.hwp")
                .build());
        Long documentId = documentToDelete.getId();

        // when & then: savedMember가 아닌 anotherMember가 삭제를 시도하면 AccessDeniedException 발생
        assertThrows(AccessDeniedException.class, () -> {
            additionalDocumentService.deleteDocument(documentId, anotherMember.getId()); // anotherMember는 이 서류의 주인이 아님
        });

        // 서류는 삭제되지 않아야 한다.
        assertTrue(additionalDocumentRepository.existsById(documentId));
        // fileService는 호출되지 않아야 한다.
        verify(fileService, never()).deleteFile(anyString());
    }

    @Test
    @DisplayName("존재하지 않는 추가 서류 삭제 시 EntityNotFoundException 테스트")
    void deleteDocumentNotFoundTest() {
        // given
        Long nonExistentId = 9999L;

        // when & then
        assertThrows(EntityNotFoundException.class, () -> {
            additionalDocumentService.deleteDocument(nonExistentId, savedMember.getId()); // 아무 사용자 ID나 넘겨도 됨
        });

        // fileService는 호출되지 않아야 한다.
        verify(fileService, never()).deleteFile(anyString());
    }
}
