package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.SpeakingRequestDto;
import com.ssafy.uisadang.backend.dto.UpdateStatusRequestDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.SpeakingRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@Tag(name = "발언 요청 API", description = "화상회의 중 발언 요청 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/speaking-request") // [수정] 컨트롤러의 기본 경로 변경
public class SpeakingRequestController {

    private final SpeakingRequestService speakingRequestService;

    @Operation(summary = "발언 요청 생성", description = "특정 회의에서 발언을 요청합니다.")
    @PostMapping("/{meetingId}") // [수정] 경로 단순화
    public ResponseEntity<SpeakingRequestDto> createRequest(
            @Parameter(description = "회의 ID") @PathVariable Long meetingId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        SpeakingRequestDto createdRequest = speakingRequestService.createRequest(meetingId, customUser.getId());
        // [수정] 생성된 리소스의 URI 경로 변경
        return ResponseEntity.created(URI.create("/v1/speaking-request/" + createdRequest.getSpeakingRequestId()))
                .body(createdRequest);
    }

    @Operation(summary = "특정 회의의 모든 발언 요청 조회", description = "특정 회의의 모든 발언 요청 목록을 요청 시간순으로 조회합니다.")
    @GetMapping("/{meetingId}") // [수정] 경로 단순화
    public ResponseEntity<List<SpeakingRequestDto>> getAllRequests(@PathVariable Long meetingId) {
        List<SpeakingRequestDto> requests = speakingRequestService.getAllRequestsByMeeting(meetingId);
        return ResponseEntity.ok(requests);
    }

    @Operation(summary = "발언 요청 상태 변경 (관리자용)", description = "특정 발언 요청의 상태를 '승인', '거부', '종료' 등으로 변경합니다.")
    @PatchMapping("/{requestId}/status") // [수정] 경로 단순화
    public ResponseEntity<SpeakingRequestDto> updateStatus(
            @Parameter(description = "발언 요청 ID") @PathVariable Long requestId,
            @RequestBody UpdateStatusRequestDto requestDto,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        SpeakingRequestDto updatedRequest = speakingRequestService.updateStatus(requestId, requestDto.getStatus(), customUser.getId());
        return ResponseEntity.ok(updatedRequest);
    }

    @Operation(summary = "발언 요청 취소 (본인)", description = "자신이 요청했던 발언을 취소합니다.")
    @DeleteMapping("/{requestId}") // [수정] 경로 단순화
    public ResponseEntity<Void> deleteRequest(
            @Parameter(description = "발언 요청 ID") @PathVariable Long requestId,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser
    ) {
        speakingRequestService.deleteRequest(requestId, customUser.getId());
        return ResponseEntity.noContent().build();
    }
}
