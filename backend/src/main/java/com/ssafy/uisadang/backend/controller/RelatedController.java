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
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
// [수정] 파일 관련 import 제거
// import org.springframework.http.MediaType;
// import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Tag(name = "이해관계자 신고", description = "이해관계자 신고 및 조회 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/related-file") // [수정] URL 경로 변경
@RequiredArgsConstructor
public class RelatedController {

    private final RelatedService relatedService;

    // 1. 이해관계자 신고 생성
    @Operation(summary = "이해관계자 신고 생성", description = "새로운 이해관계자 신고를 생성합니다.") // [수정] 파일 관련 설명 제거
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "신고 생성 성공",
                    content = @Content(schema = @Schema(implementation = RelatedDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회, 안건 또는 사용자를 찾을 수 없음")
    })
    @PostMapping // [수정] consumes 속성 제거
    public ResponseEntity<RelatedDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId,
            // [수정] @RequestPart 대신 @RequestBody를 사용하여 JSON 본문을 받음
            @Parameter(description = "신고 데이터 (JSON 형식)", required = true) @RequestBody RelatedDto dto
    ) {
        // [수정] 서비스 호출 시 파일 파라미터를 제거
        // 이 변경을 적용하려면 RelatedService의 createRelated 메소드 시그니처도 함께 수정되어야 합니다.
        RelatedDto createdDto = relatedService.createRelated(dto, userId);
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

    // 3. 현재 로그인한 사용자의 신고 목록 조회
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
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<RelatedDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @PathVariable Long meetingId
    ) {
        List<RelatedDto> dtoList = relatedService.getRelatedByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    // 5. 특정 안건에 접수된 모든 신고 조회
    @Operation(summary = "안건별 신고 목록 조회", description = "특정 안건(Agenda)에 접수된 모든 이해관계자 신고 목록을 조회합니다.")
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
