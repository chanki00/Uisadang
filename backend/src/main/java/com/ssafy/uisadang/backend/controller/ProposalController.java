package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.ProposalDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User; // import 추가
import com.ssafy.uisadang.backend.service.ProposalService;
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

@Tag(name = "주주 제안", description = "주주 제안(의안제출서) 관리 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/proposal")
@RequiredArgsConstructor
public class ProposalController {

    private final ProposalService proposalService;

    @Operation(summary = "주주 제안 정보 생성", description = "업로드된 주주 제안의 정보를 DB에 저장합니다. (파일 첨부는 선택 사항이며, 첨부 시 /api/v1/files/upload API를 먼저 사용해야 합니다.)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "제안 정보 생성 성공",
                    content = @Content(schema = @Schema(implementation = ProposalDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회 또는 사용자를 찾을 수 없음")
    })
    @PostMapping
    public ResponseEntity<ProposalDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomOAuth2User customUser,
            @RequestBody ProposalDto dto
    ) {
        ProposalDto createdDto = proposalService.createProposal(dto, customUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 주주 제안 조회", description = "ID로 특정 주주 제안 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "제안을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProposalDto> getById(
            @PathVariable Long id
    ) {
        ProposalDto dto = proposalService.getProposalById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "내 제안 목록 조회", description = "현재 로그인한 사용자가 제출한 모든 주주 제안 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/me")
    public ResponseEntity<List<ProposalDto>> getByCurrentProposer(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomOAuth2User customUser
    ) {
        List<ProposalDto> dtoList = proposalService.getProposalsByProposerId(customUser.getId());
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "총회별 주주 제안 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 주주 제안 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<ProposalDto>> getByMeetingId(
            @PathVariable Long meetingId
    ) {
        // [수정] 서비스 호출 시 사용자 ID 전달 (서비스 로직 수정 필요)
        List<ProposalDto> dtoList = proposalService.getProposalsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "주주 제안 삭제", description = "ID로 특정 주주 제안 및 관련 파일을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 제안을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            // [수정 1] 현재 사용자 정보를 받아 권한 확인에 사용
            @Parameter(hidden = true) @AuthenticationPrincipal CustomOAuth2User customUser
    ) {
        // [수정 2] 서비스 호출 시 현재 사용자 ID를 함께 전달
        proposalService.deleteProposal(id, customUser.getId());
        return ResponseEntity.noContent().build();
    }
}
