package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.service.FileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Tag(name = "파일 API", description = "파일 업로드, 다운로드, 수정, 삭제 관련 API")
@RestController
@RequestMapping("/v1/file")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    @Operation(summary = "파일 업로드", description = "서버에 파일을 업로드하고, S3에 저장된 파일의 전체 URL을 반환합니다.")
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileUploadResponse> uploadFile(
            @Parameter(description = "업로드할 파일", required = true) @RequestParam("file") MultipartFile file
    ) throws IOException {
        String fileUrl = fileService.uploadFile(file);

        FileUploadResponse response = new FileUploadResponse(
                file.getOriginalFilename(),
                fileUrl
        );

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "파일 다운로드", description = "S3에 저장된 파일을 다운로드합니다.")
    @GetMapping("/download/{storedFileName}")
    public ResponseEntity<Resource> downloadFile(
            @Parameter(description = "다운로드할 파일의 S3 내 저장 이름 (예: uuid_원본파일이름.확장자)", required = true)
            @PathVariable String storedFileName
    ) throws IOException {
        // 서비스 계층에서 이미 ResponseEntity를 생성하여 반환하므로, 그대로 반환합니다.
        return fileService.downloadFile(storedFileName);
    }

    @Operation(summary = "파일 수정", description = "기존 파일을 삭제하고 새 파일을 업로드하여 수정합니다.")
    @PostMapping(value = "/update/{oldStoredFileName}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileUploadResponse> updateFile(
            @Parameter(description = "수정할 기존 파일의 S3 내 저장 이름", required = true)
            @PathVariable String oldStoredFileName,
            @Parameter(description = "새로 업로드할 파일", required = true)
            @RequestParam("newFile") MultipartFile newFile
    ) throws IOException {
        String newFileUrl = fileService.updateFile(oldStoredFileName, newFile);

        FileUploadResponse response = new FileUploadResponse(
                newFile.getOriginalFilename(),
                newFileUrl
        );

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "파일 삭제", description = "S3에 저장된 파일을 삭제합니다.")
    @DeleteMapping("/delete/{storedFileName}")
    public ResponseEntity<Void> deleteFile(
            @Parameter(description = "삭제할 파일의 S3 내 저장 이름", required = true)
            @PathVariable String storedFileName
    ) {
        fileService.deleteFile(storedFileName);
        return ResponseEntity.noContent().build(); // 성공적으로 삭제되었음을 204 No Content로 응답
    }

    // 파일 업로드 및 수정 응답을 위한 내부 DTO 클래스
    @Getter
    @AllArgsConstructor
    private static class FileUploadResponse {
        private String originalFileName;
        private String fileUrl;
    }
}
