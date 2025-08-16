package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.dto.SplitVotesDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.SplitVoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@Tag(name = "의결권 불통일 행사", description = "불통일 의결권 신청 및 관리 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/split-vote-file")
@RequiredArgsConstructor
public class SplitVoteController {

    private final SplitVoteService splitVoteService;

    @Operation(summary = "불통일 의결권 신청 생성", description = "새로운 불통일 의결권 행사를 신청합니다.") // 파일 관련 설명 수정
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "신청 생성 성공",
                    content = @Content(schema = @Schema(implementation = SplitVoteDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자"),
            @ApiResponse(responseCode = "404", description = "관련된 총회, 안건 또는 사용자를 찾을 수 없음")
    })
    @PostMapping
    public ResponseEntity<Void> create(
                                        @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser,
                                        @RequestBody SplitVotesDto dto
    ) {
        // 여러 개의 안건 ID(agendaIds)를 순회하며 각각에 대해 SplitVote를 생성합니다.
        for (Long agendaId : dto.getAgendaIds()) {
            // 1. 올바른 Builder 패턴 사용: 각 안건에 대해 새로운 DTO를 생성합니다.
            SplitVoteDto newSplitVoteDto = SplitVoteDto.builder()
                    .meetingId(dto.getMeetingId())
                    .agendaId(agendaId) // 현재 순회 중인 안건 ID를 설정
                    .requesterId(customUser.getId()) // 인증된 사용자 ID를 설정
                    .jujuNum(dto.getJujuNum())
                    .requestedAt(LocalDateTime.now()) // 서버 시간 기준으로 신청 시각 설정
                    .stocks(dto.getStocks())
                    .filePath(dto.getFilePath())
                    .fileName(dto.getFileName())
                    .status(SplitVoteStatus.대기) // 기본 상태 설정
                    .build(); // 2. DTO 객체 생성 완료

            // 3. 완전하게 데이터가 채워진 DTO를 서비스로 전달
            splitVoteService.createSplitVote(newSplitVoteDto, customUser.getId());
        }

        // 201 Created 상태와 함께 빈 본문을 반환
        return ResponseEntity.status(HttpStatus.CREATED).build();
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
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        return ResponseEntity.ok(splitVoteService.getSplitVotesByRequesterId(customUser.getId()));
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
            @RequestBody StatusUpdateRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser) { // [추가]
        SplitVoteStatus status = SplitVoteStatus.valueOf(request.getStatus());
        SplitVoteDto updatedDto = splitVoteService.updateSplitVoteStatus(id, status, request.getRejectionReason(), customUser.getId()); // [수정]
        return ResponseEntity.ok(updatedDto);
    }

    @Operation(summary = "신청 삭제", description = "ID로 특정 불통일 의결권 신청을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 신청을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser) {
        splitVoteService.deleteSplitVote(id, customUser.getId());
        return ResponseEntity.noContent().build();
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
