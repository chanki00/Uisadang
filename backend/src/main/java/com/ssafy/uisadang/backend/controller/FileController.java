// package com.ssafy.uisadang.backend.controller;

// import com.ssafy.uisadang.backend.dto.FileUploadResultDto;
// import com.ssafy.uisadang.backend.service.FileService;
// import io.swagger.v3.oas.annotations.Operation;
// import io.swagger.v3.oas.annotations.Parameter;
// import io.swagger.v3.oas.annotations.tags.Tag;
// import lombok.RequiredArgsConstructor;
// import org.springframework.core.io.Resource;
// import org.springframework.http.MediaType;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.*;
// import org.springframework.web.multipart.MultipartFile;

// import java.io.IOException;

// @Tag(name = "파일 API", description = "파일 업로드, 다운로드, 수정, 삭제 관련 API")
// @RestController
// @RequestMapping("/v1/file") // 경로를 복수형으로 수정
// @RequiredArgsConstructor
// public class FileController {

//     private final FileService fileService;

//     @Operation(summary = "파일 업로드", description = "서버에 파일을 업로드하고, 원본 파일명과 저장된 고유 파일명을 반환합니다.")
//     @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
//     public ResponseEntity<FileUploadResultDto> uploadFile(
//             @RequestParam("file") MultipartFile file
//     ) throws IOException {

//         FileUploadResultDto resultDto = fileService.uploadFile(file);
//         return ResponseEntity.ok(resultDto);
//     }

//     @Operation(summary = "파일 다운로드", description = "S3에 저장된 파일을 다운로드합니다.")
//     @GetMapping("/download/{storedFileName}")
//     public ResponseEntity<Resource> downloadFile(
//             @Parameter(description = "다운로드할 파일의 S3 내 저장 이름 (예: uuid_원본파일이름.확장자)", required = true)
//             @PathVariable String storedFileName
//     ) throws IOException {
//         return fileService.downloadFile(storedFileName);
//     }

//     @Operation(summary = "파일 삭제", description = "S3에 저장된 파일을 삭제합니다.")
//     @DeleteMapping("/delete/{storedFileName}")
//     public ResponseEntity<Void> deleteFile(
//             @Parameter(description = "삭제할 파일의 S3 내 저장 이름", required = true)
//             @PathVariable String storedFileName
//     ) {
//         fileService.deleteFile(storedFileName);
//         return ResponseEntity.noContent().build();
//     }

// }
