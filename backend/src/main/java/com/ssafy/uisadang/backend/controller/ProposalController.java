package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.ProposalDto;
import com.ssafy.uisadang.backend.service.ProposalService;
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

@Tag(name = "주주 제안", description = "주주 제안(의안제출서) 관리 API")
@RestController
@RequestMapping("/v1/proposal")
@RequiredArgsConstructor
public class ProposalController {

    private final ProposalService proposalService;

    @Operation(summary = "주주 제안 생성", description = "새로운 주주 제안을 생성하고 관련 파일을 업로드합니다. 파일은 PDF, JPG, PNG 형식만 가능합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "제안 생성 성공",
                    content = @Content(schema = @Schema(implementation = ProposalDto.class))),
            @ApiResponse(responseCode = "400", description = "파일이 없거나, 지원하지 않는 파일 형식이거나, 잘못된 요청 데이터일 경우",
                    content = @Content), // 에러 응답에는 본문이 없을 수 있으므로 content만 명시
            @ApiResponse(responseCode = "404", description = "관련된 총회 또는 회원을 찾을 수 없음",
                    content = @Content)
    })
    @PostMapping(value = "/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE) // 이전 요청의 '/uploads' 매핑 유지
    public ResponseEntity<ProposalDto> create(
            @Parameter(description = "주주 제안 데이터 (JSON 형식)", required = true) @RequestPart("proposal") ProposalDto dto,
            @Parameter(description = "업로드할 제안서 파일 (pdf, jpg, png)", required = true) @RequestPart("file") MultipartFile file
    ) throws IOException {
        ProposalDto createdDto = proposalService.createProposal(dto, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 주주 제안 조회", description = "ID로 특정 주주 제안 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "제안을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProposalDto> getById(
            @Parameter(description = "조회할 제안의 ID", required = true) @PathVariable Long id
    ) {
        ProposalDto dto = proposalService.getProposalById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "총회별 주주 제안 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 주주 제안 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping(params = "meetingId") // /v1/proposals?meetingId=... 요청을 처리
    public ResponseEntity<List<ProposalDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true) @RequestParam Long meetingId
    ) {
        List<ProposalDto> dtoList = proposalService.getProposalsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "주주 제안 삭제", description = "ID로 특정 주주 제안 및 관련 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공 (콘텐츠 없음)"),
            @ApiResponse(responseCode = "404", description = "삭제할 제안을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 제안의 ID", required = true) @PathVariable Long id
    ) {
        proposalService.deleteProposal(id);
        return ResponseEntity.noContent().build();
    }
}
