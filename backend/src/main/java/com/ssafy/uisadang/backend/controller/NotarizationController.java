package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.NotarizationDto;
import com.ssafy.uisadang.backend.service.NotarizationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Tag(name = "공증위임장 API", description = "공증위임장 등록, 조회, 승인/반려, 삭제 API")
@RestController
@RequestMapping("/api/notarization")
@RequiredArgsConstructor
public class NotarizationController {

    private final NotarizationService notarizationService;

    @Operation(summary = "공증위임장 등록", description = "새로운 공증위임장 정보와 첨부 파일을 함께 등록합니다.")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NotarizationDto> createNotarization(
            @RequestPart("dto") NotarizationDto dto,
            @RequestPart("file") MultipartFile file) throws IOException {
        NotarizationDto createdDto = notarizationService.createNotarization(dto, file);
        return new ResponseEntity<>(createdDto, HttpStatus.CREATED);
    }

    @Operation(summary = "특정 총회의 모든 공증위임장 조회", description = "주어진 총회 ID에 해당하는 모든 공증위임장 목록을 조회합니다.")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<NotarizationDto>> getNotarizationsByMeetingId(@PathVariable Long meetingId) {
        List<NotarizationDto> dtoList = notarizationService.getNotarizationsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "공증위임장 상세 조회", description = "ID로 특정 공증위임장의 상세 정보를 조회합니다.")
    @GetMapping("/{notarizationId}")
    public ResponseEntity<NotarizationDto> getNotarizationById(@PathVariable Long notarizationId) {
        NotarizationDto dto = notarizationService.getNotarizationById(notarizationId);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "공증위임장 승인", description = "특정 공증위임장을 '승인' 상태로 변경합니다.")
    @PatchMapping("/{notarizationId}/approve")
    public ResponseEntity<NotarizationDto> approveNotarization(@PathVariable Long notarizationId) {
        NotarizationDto updatedDto = notarizationService.approveNotarization(notarizationId);
        return ResponseEntity.ok(updatedDto);
    }

    @Operation(summary = "공증위임장 반려", description = "특정 공증위임장을 '반려' 상태로 변경하고 반려 사유를 기록합니다.")
    @PatchMapping("/{notarizationId}/reject")
    public ResponseEntity<NotarizationDto> rejectNotarization(
            @PathVariable Long notarizationId,
            @RequestBody RejectionRequestDto reasonDto) {
        NotarizationDto updatedDto = notarizationService.rejectNotarization(notarizationId, reasonDto.getReason());
        return ResponseEntity.ok(updatedDto);
    }

    @Operation(summary = "공증위임장 삭제", description = "특정 공증위임장 정보와 관련 물리 파일을 함께 삭제합니다.")
    @DeleteMapping("/{notarizationId}")
    public ResponseEntity<Void> deleteNotarization(@PathVariable Long notarizationId) throws IOException {
        notarizationService.deleteNotarization(notarizationId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "첨부파일 다운로드", description = "공증위임장에 첨부된 파일을 다운로드합니다.")
    @GetMapping("/{notarizationId}/download")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long notarizationId) throws IOException {
        Resource resource = notarizationService.downloadFile(notarizationId);
        NotarizationDto dto = notarizationService.getNotarizationById(notarizationId);

        String encodedFileName = URLEncoder.encode(dto.getFileName(), StandardCharsets.UTF_8).replaceAll("\\+", "%20");
        String contentDisposition = "attachment; filename=\"" + encodedFileName + "\"";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, contentDisposition)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    // 반려 사유를 받기 위한 간단한 내부 DTO
    @Data
    private static class RejectionRequestDto {
        private String reason;
    }
}
