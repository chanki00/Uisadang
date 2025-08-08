package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.dto.ProxyDto;
import com.ssafy.uisadang.backend.service.ProxyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
// [수정] MultipartFile 관련 import 제거
// import org.springframework.web.multipart.MultipartFile;
// import org.springframework.http.MediaType;

// [수정] IOException 제거
// import java.io.IOException;
import java.util.List;

@Tag(name = "전자위임장 API", description = "전자위임장 관련 API")
@RestController
@RequestMapping("/v1/proxies") // [수정] URL을 '-file' 없이 변경
@RequiredArgsConstructor
public class ProxyController {

    private final ProxyService proxyService;


    @Operation(summary = "위임장 등록", description = "새로운 위임장 정보를 등록합니다.")
    @PostMapping
    public ResponseEntity<ProxyDto> createProxy(
            @Parameter(hidden = true) @AuthenticationPrincipal Long userId, // [추가] 토큰에서 userId 추출
            @RequestBody ProxyDto dto) {
        // [수정] 서비스 호출 시 userId 전달
        ProxyDto createdProxy = proxyService.createProxy(dto, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProxy);
    }

    @Operation(summary = "위임장 단건 조회", description = "ID로 특정 위임장을 조회합니다.")
    @GetMapping("/{proxyId}")
    public ResponseEntity<ProxyDto> getProxyById(@PathVariable Long proxyId) {
        ProxyDto proxy = proxyService.getProxyById(proxyId);
        return ResponseEntity.ok(proxy);
    }

    @Operation(summary = "총회별 위임장 목록 조회", description = "특정 총회에 제출된 모든 위임장 목록을 조회합니다.")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<ProxyDto>> getProxiesByMeetingId(@PathVariable Long meetingId) {
        List<ProxyDto> proxies = proxyService.getProxiesByMeetingId(meetingId);
        return ResponseEntity.ok(proxies);
    }

    @Operation(summary = "회원별 위임받은 목록 조회", description = "특정 회원(대리인)에게 위임된 모든 위임장 목록을 조회합니다.")
    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<ProxyDto>> getProxiesByMemberId(@PathVariable Long memberId) {
        List<ProxyDto> proxies = proxyService.getProxiesByMemberId(memberId);
        return ResponseEntity.ok(proxies);
    }

    @Operation(summary = "위임장 상태 변경", description = "특정 위임장의 상태를 '승인' 또는 '반려'로 변경합니다.")
    @PatchMapping("/{proxyId}/status")
    public ResponseEntity<ProxyDto> updateProxyStatus(
            @PathVariable Long proxyId,
            @RequestBody UpdateProxyStatusRequest request) {
        ProxyDto updatedProxy = proxyService.updateProxyStatus(proxyId, request.getStatus(), request.getRejectionReason());
        return ResponseEntity.ok(updatedProxy);
    }

    @Operation(summary = "위임장 삭제", description = "특정 위임장을 삭제합니다.")
    @DeleteMapping("/{proxyId}")
    // [수정] throws IOException 제거
    public ResponseEntity<Void> deleteProxy(@PathVariable Long proxyId) {
        proxyService.deleteProxy(proxyId);
        return ResponseEntity.noContent().build();
    }

    // 상태 변경 요청을 받기 위한 내부 DTO 클래스 (원본 유지)
    @Getter
    @Setter
    private static class UpdateProxyStatusRequest {
        private ProxyStatus status;
        private String rejectionReason;
    }
}
