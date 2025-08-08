package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.JujuListFileDto;
import com.ssafy.uisadang.backend.service.JujuListFileService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Tag(name = "주주명부 파일", description = "주주명부 파일 관리 API")
@SecurityRequirement(name = "bearer-key") // Swagger에서 인증 토큰을 요구하도록 설정
@RestController
@RequestMapping("/v1/juju-list-file")  // URL을 복수형으로 수정
@RequiredArgsConstructor
public class JujuListFileController {

    private final JujuListFileService jujuListFileService;

    @Operation(summary = "주주명부 파일 생성", description = "새로운 주주명부 파일을 생성하고 업로드합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "파일 생성 성공",
                    content = @Content(schema = @Schema(implementation = JujuListFileDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회 또는 사용자를 찾을 수 없음")
    })
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<JujuListFileDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId, // JWT 토큰에서 사용자 ID 추출
            @Parameter(description = "주주명부 파일 데이터 (JSON 형식)", required = true) @RequestPart("jujuListFile") JujuListFileDto dto,
            @Parameter(description = "업로드할 주주명부 파일", required = true) @RequestPart("file") MultipartFile file
    ) {
        // 서비스 호출 시, 인증된 사용자 ID와 파일을 함께 전달
        JujuListFileDto createdDto = jujuListFileService.createJujuListFile(dto, userId, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 주주명부 파일 조회", description = "ID로 특정 주주명부 파일 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "파일을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<JujuListFileDto> getById(@PathVariable Long id) {
        JujuListFileDto dto = jujuListFileService.getJujuListFileById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "내 주주명부 파일 목록 조회", description = "현재 로그인한 사용자가 제출한 모든 주주명부 파일 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/me")
    public ResponseEntity<List<JujuListFileDto>> getByCurrentSubmitter(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId
    ) {
        List<JujuListFileDto> dtoList = jujuListFileService.getJujuListFilesBySubmitterId(userId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "총회별 주주명부 파일 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 주주명부 파일 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<JujuListFileDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @PathVariable Long meetingId
    ) {
        List<JujuListFileDto> dtoList = jujuListFileService.getJujuListFilesByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "주주명부 파일 삭제", description = "ID로 특정 주주명부 파일 및 실제 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 파일을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jujuListFileService.deleteJujuListFile(id);
        return ResponseEntity.noContent().build();
    }
}
