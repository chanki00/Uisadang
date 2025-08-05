package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.DeclarationOfInterestDto;
import com.ssafy.uisadang.backend.service.DeclarationOfInterestService;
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

import java.util.List;

@Tag(name = "이해관계자 신고", description = "이해관계자 신고 및 조회 API")
@RestController
@RequestMapping("/v1/declaration-of-interest")
@RequiredArgsConstructor
public class DeclarationOfInterestController {

    private final DeclarationOfInterestService declarationService;

    // 1. 이해관계자 신고 생성 (파일 포함 가능)
    @Operation(summary = "이해관계자 신고 생성", description = "새로운 이해관계자 신고를 생성합니다. 증빙 파일을 함께 업로드할 수 있습니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "신고 생성 성공",
                    content = @Content(schema = @Schema(implementation = DeclarationOfInterestDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "404", description = "관련된 총회 또는 안건을 찾을 수 없음")
    })
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE) // 파일 업로드를 위해 multipart/form-data 사용
    public ResponseEntity<DeclarationOfInterestDto> create(
            @Parameter(description = "신고 데이터 (JSON 형식)", required = true) @RequestPart("declaration") DeclarationOfInterestDto dto,
            @Parameter(description = "증빙 파일 (선택)") @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        // --- 파일 처리 로직 (S3 업로드 등) ---
        if (file != null && !file.isEmpty()) {
            // String uploadedFileName = fileStorageService.storeFile(file); // 예: 파일 저장 서비스 호출
            // dto.setFileName(uploadedFileName);
        }

        DeclarationOfInterestDto createdDto = declarationService.createDeclaration(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    // 2. ID로 신고 단건 조회
    @Operation(summary = "신고 단건 조회", description = "ID로 특정 이해관계자 신고 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "신고를 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<DeclarationOfInterestDto> getById(
            @Parameter(description = "조회할 신고의 ID", required = true) @PathVariable Long id
    ) {
        DeclarationOfInterestDto dto = declarationService.getDeclarationById(id);
        return ResponseEntity.ok(dto);
    }

    // 3. 특정 총회에 접수된 모든 신고 조회
    @Operation(summary = "총회별 신고 목록 조회", description = "특정 총회(Meeting)에 접수된 모든 이해관계자 신고 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping(params = "meetingId") // 'meetingId' 파라미터가 있을 때 이 메서드가 매핑됨
    public ResponseEntity<List<DeclarationOfInterestDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @RequestParam Long meetingId
    ) {
        List<DeclarationOfInterestDto> dtoList = declarationService.getDeclarationsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    // 4. 특정 안건에 접수된 모든 신고 조회
    @Operation(summary = "안건별 신고 목록 조회", description = "특정 안건(Agenda)에 접수된 모든 이해관계자 신고 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping(params = "agendaId") // 'agendaId' 파라미터가 있을 때 이 메서드가 매핑됨
    public ResponseEntity<List<DeclarationOfInterestDto>> getByAgendaId(
            @Parameter(description = "조회할 안건의 ID", required = true) @RequestParam Long agendaId
    ) {
        List<DeclarationOfInterestDto> dtoList = declarationService.getDeclarationsByAgendaId(agendaId);
        return ResponseEntity.ok(dtoList);
    }

    // 5. 신고 삭제
    @Operation(summary = "신고 삭제", description = "ID로 특정 이해관계자 신고를 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 신고를 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 신고의 ID", required = true) @PathVariable Long id
    ) {
        declarationService.deleteDeclaration(id);
        return ResponseEntity.noContent().build();
    }
}
