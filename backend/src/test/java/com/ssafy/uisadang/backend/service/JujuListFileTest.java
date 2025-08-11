package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.dto.JujuListFileDto;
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
public class JujuListFileTest {

    @Autowired
    private JujuListFileService jujuListFileService;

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
                .email("test.submitter.juju@example.com")
                .name("주주명부제출자")
                // ... 기타 Member 엔티티의 필수 필드들을 여기에 추가 ...
                .build());

        // 2. 생성된 사용자를 'host'로 하여 테스트용 총회를 생성합니다.
        MeetingDto meetingDto = MeetingDto.builder()
                .title("주주명부 파일 테스트용 총회")
                .hostId(testSubmitter.getId())
                .datetime(LocalDateTime.now().plusDays(60))
                .isOffline(true)
                .isPublic(true)
                .status(MeetingStatus.예정)
                .build();
        testMeeting = meetingService.createMeeting(meetingDto);
    }

    @Test
    @DisplayName("성공: 주주명부 파일 정보 생성")
    void createJujuListFileTest() {
        // given: 새로운 주주명부 파일 정보
        JujuListFileDto newDto = JujuListFileDto.builder()
                .meetingId(testMeeting.getId())
                .fileName("shareholders_2025_q3.csv")
                .filePath("/uploads/juju-list/shareholders_2025_q3.csv")
                .build();

        // when: 주주명부 파일 정보를 생성하면 (MultipartFile 인자 제거)
        JujuListFileDto createdDto = jujuListFileService.createJujuListFile(newDto, testSubmitter.getId());

        // then: ID가 발급되고, 모든 정보가 올바르게 저장되어야 한다.
        assertNotNull(createdDto.getId());
        assertThat(createdDto.getSubmitterId()).isEqualTo(testSubmitter.getId());
        assertThat(createdDto.getFileName()).isEqualTo("shareholders_2025_q3.csv");
    }

    @Test
    @DisplayName("성공: 제출자 ID로 주주명부 파일 목록 조회")
    void getJujuListFilesBySubmitterIdTest() {
        // given: 현재 테스트 사용자로 2개의 파일 정보를 생성
        createDummyJujuListFile("file1.csv");
        createDummyJujuListFile("file2.csv");

        // when: 제출자 ID로 파일 목록을 조회하면
        List<JujuListFileDto> foundList = jujuListFileService.getJujuListFilesBySubmitterId(testSubmitter.getId());

        // then: 정확히 2개의 파일 정보만 조회되어야 한다.
        assertThat(foundList).isNotNull();
        assertThat(foundList.size()).isEqualTo(2);
    }

    @Test
    @DisplayName("성공: 파일의 소유자가 삭제를 요청하면 파일이 정상적으로 삭제된다")
    void deleteJujuListFileTest_Success_When_Owner_Deletes() { // 테스트 이름 명확화
        // given: 삭제할 파일 정보를 미리 생성
        JujuListFileDto createdDto = createDummyJujuListFile("to_delete.csv");
        Long idToDelete = createdDto.getId();
        Long ownerId = createdDto.getSubmitterId(); // 1. 이 파일의 소유자(제출자) ID를 가져옵니다.

        // when: 파일의 소유자가 해당 파일 정보 삭제를 요청하면
        jujuListFileService.deleteJujuListFile(idToDelete, ownerId); // 2. 소유자 ID를 함께 전달합니다.

        // then: 다시 조회했을 때 파일을 찾을 수 없다는 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            jujuListFileService.getJujuListFileById(idToDelete);
        });
    }


    @Test
    @DisplayName("실패: 존재하지 않는 총회 ID로 파일 정보 생성 시 예외 발생")
    void createJujuListFile_WithNonExistentMeeting_ShouldThrowException() {
        // given: 존재하지 않는 총회 ID를 사용한 파일 정보
        Long nonExistentMeetingId = 9999L;
        JujuListFileDto dto = JujuListFileDto.builder()
                .meetingId(nonExistentMeetingId)
                .fileName("fail.csv")
                .filePath("/uploads/fail.csv")
                .build();

        // when & then: 파일 정보 생성 시 EntityNotFoundException 예외가 발생해야 한다.
        assertThrows(EntityNotFoundException.class, () -> {
            // 서비스 호출 시그니처를 올바르게 수정
            jujuListFileService.createJujuListFile(dto, testSubmitter.getId());
        });
    }

    // --- 테스트 코드 중복을 줄이기 위한 private 헬퍼 메서드 (수정됨) ---
    private JujuListFileDto createDummyJujuListFile(String fileName) {
        JujuListFileDto dtoToCreate = JujuListFileDto.builder()
                .meetingId(testMeeting.getId())
                .fileName(fileName)
                .filePath("/uploads/dummy/" + fileName)
                .build();

        // createJujuListFile 호출 시 더 이상 파일 객체를 전달하지 않음
        return jujuListFileService.createJujuListFile(dtoToCreate, testSubmitter.getId());
    }
}
