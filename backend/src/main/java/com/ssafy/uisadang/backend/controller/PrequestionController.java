package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.UserRole;
import com.ssafy.uisadang.backend.dto.MemberResponse;
import com.ssafy.uisadang.backend.dto.PrequestionDto;
import com.ssafy.uisadang.backend.dto.PrequestionStatusUpdateRequestDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.MemberService; // MemberService 임포트
import com.ssafy.uisadang.backend.service.PrequestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@Tag(name = "사전 질문", description = "사전 질문서 관리 API")
@SecurityRequirement(name = "bearer-key")
@RestController
@RequestMapping("/v1/prequestion")
@RequiredArgsConstructor
public class PrequestionController {

    private final PrequestionService prequestionService;
    private final MemberService memberService; // 관리자 권한 확인을 위한 의존성 주입

    @Operation(summary = "사전 질문 정보 생성", description = "사전 질문 정보를 DB에 저장합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "질문 정보 생성 성공",
                    content = @Content(schema = @Schema(implementation = PrequestionDto.class))),
            @ApiResponse(responseCode = "404", description = "총회 또는 사용자를 찾을 수 없음")
    })
    @PostMapping
    public ResponseEntity<PrequestionDto> create(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser,
            @RequestBody PrequestionDto dto
    ) {
        PrequestionDto createdDto = prequestionService.createPrequestion(dto, customUser.getId());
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
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        // [오타 수정] getPquestionsBy... -> getPrequestionsBy...
        List<PrequestionDto> dtoList = prequestionService.getPrequestionsBySubmitterId(customUser.getId());
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "총회별 사전 질문 목록 조회", description = "특정 총회(Meeting)에 제출된 모든 사전 질문 목록을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<PrequestionDto>> getByMeetingId(@PathVariable Long meetingId) {
        // [오타 수정] getPquestionsBy... -> getPrequestionsBy...
        List<PrequestionDto> dtoList = prequestionService.getPrequestionsByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    // --- [신규] 사전 질문 상태 변경 API (관리자용) ---
    @Operation(summary = "사전 질문 상태 변경 (승인/반려)", description = "관리자가 사전 질문의 상태를 '승인' 또는 '반려'로 변경합니다. (관리자 권한 필요)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "상태 변경 성공",
                    content = @Content(schema = @Schema(implementation = PrequestionDto.class))),
            @ApiResponse(responseCode = "403", description = "권한 없음 (관리자가 아님)"),
            @ApiResponse(responseCode = "404", description = "질문 또는 사용자를 찾을 수 없음")
    })
    @PatchMapping("/{prequestionId}/status")
    public ResponseEntity<PrequestionDto> updateStatus(
            @Parameter(description = "상태를 변경할 질문의 ID") @PathVariable Long prequestionId,
            @RequestBody PrequestionStatusUpdateRequestDto requestDto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        // 관리자 권한 확인
        MemberResponse member = memberService.findById(customUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("요청한 사용자 정보를 찾을 수 없습니다. ID: " + customUser.getId()));

        if (member.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException("이 작업을 수행할 권한이 없습니다.");
        }

        // 서비스 로직 호출
        PrequestionDto updatedDto = prequestionService.updatePrequestionStatus(
                prequestionId,
                requestDto.getStatus(),
                requestDto.getRejectReason()
        );
        return ResponseEntity.ok(updatedDto);
    }


    @Operation(summary = "사전 질문 삭제", description = "ID로 특정 사전 질문을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "403", description = "삭제 권한 없음"),
            @ApiResponse(responseCode = "404", description = "삭제할 질문을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        prequestionService.deletePrequestion(id, customUser.getId());
        return ResponseEntity.noContent().build();
    }
}
