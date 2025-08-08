package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.PrequestionDto;
import com.ssafy.uisadang.backend.service.PrequestionService;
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

import java.util.List;

@Tag(name = "사전 질문", description = "사전 질문서 관리 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/prequestions") // URL을 복수형으로 수정
@RequiredArgsConstructor
public class PrequestionController {

    private final PrequestionService prequestionService;

    @Operation(summary = "사전 질문 정보 생성", description = "업로드된 사전 질문의 정보를 DB에 저장합니다. (파일 첨부는 선택 사항이며, 첨부 시 /api/v1/files/upload API를 먼저 사용해야 합니다.)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "질문 정보 생성 성공",
                    content = @Content(schema = @Schema(implementation = PrequestionDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회를 찾을 수 없음")
    })
    @PostMapping // consumes 속성 제거
    public ResponseEntity<PrequestionDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId,
            @RequestBody PrequestionDto dto // @RequestPart -> @RequestBody로 변경
    ) {
        // 서비스 호출 시, 파일 객체 없이 DTO와 사용자 ID만 전달합니다.
        // 이 변경에 맞춰 PrequestionService.createPrequestion의 파라미터에서도 MultipartFile이 제거되어야 합니다.
        PrequestionDto createdDto = prequestionService.createPrequestion(dto, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 사전 질문 조회", description = "ID로 특정 사전 질문 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "질문을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PrequestionDto> getById(@PathVariable Long id) {
        PrequestionDto dto = prequestionService.getPrequestionById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "내 질문 목록 조회", description = "현재 로그인한 사용자가 제출한 모든 사전 질문 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/me")
    public ResponseEntity<List<PrequestionDto>> getByCurrentSubmitter(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId
    ) {
        List<PrequestionDto> dtoList = prequestionService.getPquestionsBySubmitterId(userId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "총회별 사전 질문 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 사전 질문 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<PrequestionDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @PathVariable Long meetingId
    ) {
        List<PrequestionDto> dtoList = prequestionService.getPquestionsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "사전 질문 삭제", description = "ID로 특정 사전 질문 및 관련 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 질문을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        prequestionService.deletePrequestion(id);
        return ResponseEntity.noContent().build();
    }
}
