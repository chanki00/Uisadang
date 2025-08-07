package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.service.SplitVoteService;
// import com.ssafy.uisadang.backend.service.FileService; // 파일 처리 서비스가 있다면 주입
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Tag(name = "의결권 불통일 행사", description = "불통일 의결권 신청 및 관리 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/split-vote-file")
@RequiredArgsConstructor
public class SplitVoteController {

    private final SplitVoteService splitVoteService;
    // private final FileService fileService; // 파일 저장을 위한 서비스 (가정)

    // --- 신규 추가: 파일 업로드 전용 API ---
    @Operation(summary = "불통일 의결권 증빙 파일 업로드", description = "증빙 파일을 서버에 업로드하고, 저장된 파일명과 경로를 반환받습니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "파일 업로드 성공"),
            @ApiResponse(responseCode = "400", description = "잘못된 파일 형식 또는 크기 초과")
    })
    @PostMapping(value = "/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileUploadResponse> uploadFile(
            @Parameter(description = "업로드할 증빙 파일", required = true) @RequestPart("file") MultipartFile file
    ) {
        // 실제로는 FileService를 통해 파일을 저장하고, 저장된 경로와 파일명을 반환받아야 합니다.
        // FileUploadResponse response = fileService.upload(file, "split-vote-files");
        // 아래는 로직을 보여주기 위한 예시 코드입니다.
        FileUploadResponse response = new FileUploadResponse(
                file.getOriginalFilename(),
                "/uploads/split-vote/" + System.currentTimeMillis() + "_" + file.getOriginalFilename()
        );
        return ResponseEntity.ok(response);
    }

    // --- 수정된 부분: 불통일 의결권 신청 생성 ---
    @Operation(summary = "불통일 의결권 신청 생성", description = "새로운 불통일 의결권 행사를 신청합니다. 파일 정보는 DTO에 포함하여 전송합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "신청 생성 성공",
                    content = @Content(schema = @Schema(implementation = SplitVoteDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회, 안건 또는 사용자를 찾을 수 없음")
    })
    @PostMapping // consumes 속성 제거, @RequestBody로 변경
    public ResponseEntity<SplitVoteDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId,
            @RequestBody SplitVoteDto dto // @RequestPart -> @RequestBody
    ) {
        // 서비스 호출 시, MultipartFile 파라미터는 이제 사용하지 않으므로 null을 전달합니다.
        SplitVoteDto createdDto = splitVoteService.createSplitVote(dto, userId, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 신청 단건 조회", description = "ID로 특정 불통일 의결권 신청 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "신청을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<SplitVoteDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(splitVoteService.getSplitVoteById(id));
    }

    @Operation(summary = "내 신청 목록 조회", description = "현재 로그인한 사용자가 신청한 모든 불통일 의결권 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/me")
    public ResponseEntity<List<SplitVoteDto>> getByCurrentUser(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId
    ) {
        return ResponseEntity.ok(splitVoteService.getSplitVotesByRequesterId(userId));
    }

    @Operation(summary = "총회별 신청 목록 조회", description = "특정 총회(Meeting) ID에 해당하는 모든 신청 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<SplitVoteDto>> getByMeetingId(@PathVariable Long meetingId) {
        return ResponseEntity.ok(splitVoteService.getSplitVotesByMeetingId(meetingId));
    }

    @Operation(summary = "신청 상태 변경 (승인/반려)", description = "특정 신청의 상태를 '승인' 또는 '반려'로 변경합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "상태 변경 성공"),
            @ApiResponse(responseCode = "400", description = "잘못된 상태 값 요청"),
            @ApiResponse(responseCode = "404", description = "상태를 변경할 신청을 찾을 수 없음")
    })
    @PatchMapping("/{id}/status")
    public ResponseEntity<SplitVoteDto> updateStatus(
            @Parameter(description = "상태를 변경할 신청의 ID", required = true) @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {
        // 서비스의 타입 안정성을 위해 String을 Enum으로 변환하여 전달
        SplitVoteStatus status = SplitVoteStatus.valueOf(request.getStatus());
        SplitVoteDto updatedDto = splitVoteService.updateSplitVoteStatus(id, status, request.getRejectionReason());
        return ResponseEntity.ok(updatedDto);
    }

    @Operation(summary = "신청 삭제", description = "ID로 특정 불통일 의결권 신청을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 신청을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        splitVoteService.deleteSplitVote(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 파일 업로드 응답을 위한 내부 DTO 클래스
     */
    @Getter
    @AllArgsConstructor
    static class FileUploadResponse {
        private String fileName;
        private String filePath;
    }

    /**
     * 상태 변경 요청을 받기 위한 내부 DTO 클래스
     */
    @Getter
    @Setter
    static class StatusUpdateRequest {
        @Schema(description = "변경할 새로운 상태. '대기', '승인', '반려' 중 하나", example = "승인", requiredMode = Schema.RequiredMode.REQUIRED)
        private String status;
        @Schema(description = "반려 시 필요한 반려 사유", example = "서류 미비")
        private String rejectionReason;
    }
}
