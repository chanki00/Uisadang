package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.PrequestionDto;
import com.ssafy.uisadang.backend.service.PrequestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Tag(name = "사전 질문", description = "사전 질문서 관리 API")
@RestController
@RequestMapping("/v1/prequestions")
@RequiredArgsConstructor
public class PrequestionController {

    private final PrequestionService prequestionService;

    @Operation(summary = "사전 질문 생성", description = "새로운 사전 질문을 생성하고 관련 파일을 업로드합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "질문 생성 성공",
                    content = @Content(schema = @Schema(implementation = PrequestionDto.class))),
            @ApiResponse(responseCode = "400", description = "파일이 없거나 잘못된 요청 데이터"),
            @ApiResponse(responseCode = "404", description = "관련된 총회를 찾을 수 없음")
    })
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE) // 파일 업로드를 위해 multipart/form-data 사용 명시
    public ResponseEntity<PrequestionDto> create(
            @Parameter(description = "사전 질문 데이터 (JSON 형식)", required = true) @RequestPart("prequestion") PrequestionDto dto,
            @Parameter(description = "업로드할 첨부 파일", required = true) @RequestPart("file") MultipartFile file
    ) throws IOException {
        PrequestionDto createdDto = prequestionService.createPrequestion(dto, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 사전 질문 조회", description = "ID로 특정 사전 질문 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "질문을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PrequestionDto> getById(
            @Parameter(description = "조회할 질문의 ID", required = true) @PathVariable Long id
    ) {
        PrequestionDto dto = prequestionService.getPrequestionById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "총회별 사전 질문 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 사전 질문 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping(params = "meetingId") // /v1/prequestions?meetingId=... 요청을 처리
    public ResponseEntity<List<PrequestionDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @RequestParam Long meetingId
    ) {
        List<PrequestionDto> dtoList = prequestionService.getPquestionsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "사전 질문 삭제", description = "ID로 특정 사전 질문 및 관련 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공 (콘텐츠 없음)"),
            @ApiResponse(responseCode = "404", description = "삭제할 질문을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 질문의 ID", required = true) @PathVariable Long id
    ) {
        prequestionService.deletePrequestion(id);
        return ResponseEntity.noContent().build();
    }
}
