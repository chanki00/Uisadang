package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.RelatedDto;
import com.ssafy.uisadang.backend.service.RelatedService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Tag(name = "이해관계자 신고", description = "이해관계자 신고 및 조회 API")
@SecurityRequirement(name = "bearer-key") // Swagger에서 인증 토큰을 요구하도록 설정
@RestController
@RequestMapping("/v1/related-file") // URL 경로 수정
@RequiredArgsConstructor
public class RelatedController {

    private final RelatedService relatedService;

    // 1. 이해관계자 신고 생성 (파일 포함 가능)
    @Operation(summary = "이해관계자 신고 생성", description = "새로운 이해관계자 신고를 생성합니다. 증빙 파일을 함께 업로드할 수 있습니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "신고 생성 성공",
                    content = @Content(schema = @Schema(implementation = RelatedDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회, 안건 또는 사용자를 찾을 수 없음")
    })
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RelatedDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId, // JWT 토큰에서 사용자 ID 추출
            @Parameter(description = "신고 데이터 (JSON 형식)", required = true) @RequestPart("related") RelatedDto dto,
            @Parameter(description = "증빙 파일 (선택)") @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        // 서비스 호출 시, 인증된 사용자 ID와 파일을 함께 전달
        RelatedDto createdDto = relatedService.createRelated(dto, userId, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    // 2. ID로 신고 단건 조회
    @Operation(summary = "신고 단건 조회", description = "ID로 특정 이해관계자 신고 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "신고를 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<RelatedDto> getById(
            @Parameter(description = "조회할 신고의 ID", required = true) @PathVariable Long id
    ) {
        RelatedDto dto = relatedService.getRelatedById(id);
        return ResponseEntity.ok(dto);
    }

    // 3. (신규 추가) 현재 로그인한 사용자의 신고 목록 조회
    @Operation(summary = "내 신고 목록 조회", description = "현재 로그인한 사용자가 제출한 모든 이해관계자 신고 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/me")
    public ResponseEntity<List<RelatedDto>> getByCurrentUser(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId
    ) {
        List<RelatedDto> dtoList = relatedService.getRelatedBySubmitterId(userId);
        return ResponseEntity.ok(dtoList);
    }

    // 4. 특정 총회에 접수된 모든 신고 조회
    @Operation(summary = "총회별 신고 목록 조회", description = "특정 총회(Meeting)에 접수된 모든 이해관계자 신고 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<RelatedDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @PathVariable Long meetingId
    ) {
        List<RelatedDto> dtoList = relatedService.getRelatedByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    // 5. 특정 안건에 접수된 모든 신고 조회
    @Operation(summary = "안건별 신고 목록 조회", description = "특정 안건(Agenda)에 접수된 모든 이해관계자 신고 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping("/agenda/{agendaId}")
    public ResponseEntity<List<RelatedDto>> getByAgendaId(
            @Parameter(description = "조회할 안건의 ID", required = true) @PathVariable Long agendaId
    ) {
        List<RelatedDto> dtoList = relatedService.getRelatedByAgendaId(agendaId);
        return ResponseEntity.ok(dtoList);
    }

    // 6. 신고 삭제
    @Operation(summary = "신고 삭제", description = "ID로 특정 이해관계자 신고를 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 신고를 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 신고의 ID", required = true) @PathVariable Long id
    ) {
        relatedService.deleteRelated(id);
        return ResponseEntity.noContent().build();
    }
}
