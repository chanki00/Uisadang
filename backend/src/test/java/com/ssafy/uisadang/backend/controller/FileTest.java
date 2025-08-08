package com.ssafy.uisadang.backend.controller;

import com.amazonaws.services.s3.AmazonS3;
import com.ssafy.uisadang.backend.service.FileService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest // 실제 스프링 컨테이너를 로드
class FileTest {

    @Autowired
    private FileService fileService;

    // [수정] MockitoBean 대신 실제 AmazonS3 클라이언트를 주입받아 검증에 사용합니다.
    @Autowired
    private AmazonS3 amazonS3Client;

    @Value("${aws.s3.bucket}") // application.yml의 버킷 이름을 가져옵니다.
    private String bucket;

    private MockMultipartFile mockFile;
    private String storedFileNameForCleanup; // 테스트 후 삭제할 파일 이름을 저장하는 변수

    @BeforeEach
    void setUp() {
        mockFile = new MockMultipartFile(
                "file",
                "test-file.txt",
                MediaType.TEXT_PLAIN_VALUE,
                "This is a test file content.".getBytes()
        );
        storedFileNameForCleanup = null; // 각 테스트 시작 전 초기화
    }

    // [추가] 각 테스트 실행 후, 생성된 파일을 S3에서 삭제하는 로직
    @AfterEach
    void tearDown() {
        if (storedFileNameForCleanup != null) {
            amazonS3Client.deleteObject(bucket, storedFileNameForCleanup);
        }
    }

    @Test
    @DisplayName("파일 업로드 서비스 - 실제 S3 연동 성공 테스트")
    void uploadFile_Success_WithRealS3() throws IOException {
        // when
        String resultUrl = fileService.uploadFile(mockFile);

        // then
        // 1. 반환된 URL이 null이 아니고, 버킷 URL로 시작하는지 확인
        assertThat(resultUrl).isNotNull();
        assertThat(resultUrl).startsWith("https://" + bucket);

        // 2. 실제 S3 버킷에 파일이 존재하는지 확인
        storedFileNameForCleanup = resultUrl.substring(resultUrl.lastIndexOf("/") + 1);
        boolean fileExists = amazonS3Client.doesObjectExist(bucket, storedFileNameForCleanup);
        assertTrue(fileExists, "업로드된 파일이 S3 버킷에 존재해야 합니다.");
    }

    @Test
    @DisplayName("파일 삭제 서비스 - 실제 S3 연동 성공 테스트")
    void deleteFile_Success_WithRealS3() throws IOException {
        // given: 먼저 삭제할 파일을 실제로 업로드합니다.
        String fileUrl = fileService.uploadFile(mockFile);
        String storedFileName = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
        // tearDown에서 삭제되지 않도록 cleanup 변수를 사용하지 않음

        // when: 파일 삭제 서비스를 호출합니다.
        fileService.deleteFile(storedFileName);

        // then: 실제 S3 버킷에서 파일이 삭제되었는지 확인합니다.
        boolean fileExists = amazonS3Client.doesObjectExist(bucket, storedFileName);
        assertFalse(fileExists, "삭제된 파일은 S3 버킷에 더 이상 존재하지 않아야 합니다.");
    }

    @Test
    @DisplayName("파일 다운로드 서비스 - 실제 S3 연동 성공 테스트")
    void downloadFile_Success_WithRealS3() throws IOException {
        // given: 다운로드할 파일을 실제로 업로드합니다.
        String fileUrl = fileService.uploadFile(mockFile);
        storedFileNameForCleanup = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);

        // when: 파일 다운로드 서비스를 호출합니다.
        ResponseEntity<Resource> responseEntity = fileService.downloadFile(storedFileNameForCleanup);

        // then
        // 1. 응답 상태 코드가 200 OK인지 확인
        assertThat(responseEntity.getStatusCode().is2xxSuccessful()).isTrue();

        // 2. 응답 본문(파일 내용)이 업로드한 파일 내용과 일치하는지 확인
        assertThat(responseEntity.getBody().getContentAsByteArray()).isEqualTo(mockFile.getBytes());

        // 3. Content-Type 헤더가 올바른지 확인
        assertThat(responseEntity.getHeaders().getContentType().toString()).isEqualTo(MediaType.TEXT_PLAIN_VALUE);
    }
}
