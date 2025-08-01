package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.JujuListFileDto;
import com.ssafy.uisadang.backend.service.JujuFileListService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "주주명단 파일", description = "주주명단 파일 관련 API")
@RestController
@RequestMapping("/v1/juju-list-files")  // API 기본 경로 설정 (버전 v1)
@RequiredArgsConstructor
public class JujuListFileController {

    private final JujuFileListService jujuFileListService;

    /**
     * 전체 jujuListFile 목록 조회 (DTO 리스트 반환)
     * GET /v1/juju-list-files
     */
    @Operation(summary = "전체 주주명단 파일 목록 조회", description = "모든 주주명단 파일의 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = JujuListFileDto.class)))
    })
    @GetMapping
    public ResponseEntity<List<JujuListFileDto>> getAll() {
        List<JujuListFileDto> list = jujuFileListService.findAll();
        return ResponseEntity.ok(list);
    }

    /**
     * 특정 JujuListFile 단건 조회 (DTO 반환)
     * GET /v1/juju-list-files/{id}
     */
    @Operation(summary = "주주명단 파일 단건 조회", description = "ID로 특정 주주명단 파일을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = JujuListFileDto.class))),
            @ApiResponse(responseCode = "404", description = "해당 ID의 주주명단 파일을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<JujuListFileDto> getById(
            @Parameter(description = "조회할 주주명단 파일의 ID", required = true, example = "1")
            @PathVariable Long id) {
        return jujuFileListService.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * 특정 meetingId로 연관된 JujuListFile 리스트 조회 (DTO 리스트 반환)
     * GET /v1/juju-list-files/meeting/{meetingId}
     */
    @Operation(summary = "총회 별 주주명단 파일 목록 조회", description = "총회 ID를 통해 연관된 주주명단 파일 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = JujuListFileDto.class)))
    })
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<JujuListFileDto>> getByMeetingId(
            @Parameter(description = "총회 ID", required = true, example = "10")
            @PathVariable Long meetingId) {
        List<JujuListFileDto> list = jujuFileListService.findByMeetingId(meetingId);
        return ResponseEntity.ok(list);
    }

    /**
     * JujuListFile 생성 또는 업데이트 (DTO 사용)
     * POST /v1/juju-list-files
     */
    @Operation(summary = "주주명단 파일 생성 또는 업데이트", description = "새로운 주주명단 파일을 생성하거나 기존 파일을 업데이트합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "생성 또는 업데이트 성공",
                    content = @Content(schema = @Schema(implementation = JujuListFileDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청")
    })
    @PostMapping
    public ResponseEntity<JujuListFileDto> create(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "생성 또는 업데이트할 주주명단 파일 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = JujuListFileDto.class))
            )
            @RequestBody JujuListFileDto dto) {
        JujuListFileDto saved = jujuFileListService.save(dto);
        return ResponseEntity.ok(saved);
    }

    /**
     * JujuListFile 단건 삭제
     * DELETE /v1/juju-list-files/{id}
     */
    @Operation(summary = "주주명단 파일 삭제", description = "ID에 해당하는 주주명단 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 주주명단 파일을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 주주명단 파일의 ID", required = true, example = "1")
            @PathVariable Long id) {
        jujuFileListService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
