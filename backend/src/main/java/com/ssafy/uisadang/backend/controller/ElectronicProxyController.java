package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.ElectronicProxyDto;
import com.ssafy.uisadang.backend.dto.UpdateProxyStatusRequest;
import com.ssafy.uisadang.backend.service.ElectronicProxyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "전자위임장", description = "전자위임장 관련 API")
@RestController
@RequestMapping("/v1/electronic-proxy")
@RequiredArgsConstructor
public class ElectronicProxyController {

    private final ElectronicProxyService electronicProxyService;

    @Operation(summary = "전자위임장 제출", description = "새로운 전자위임장을 생성합니다.")
    @PostMapping
    public ResponseEntity<ElectronicProxyDto> createProxy(@RequestBody ElectronicProxyDto createDto) {
        ElectronicProxyDto createdProxy = electronicProxyService.createProxy(createDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProxy);
    }

    @Operation(summary = "ID로 전자위임장 조회", description = "특정 ID의 전자위임장 정보를 조회합니다.")
    @GetMapping("/{proxyId}")
    public ResponseEntity<ElectronicProxyDto> getProxyById(@PathVariable Long proxyId) {
        return electronicProxyService.getProxyById(proxyId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Operation(summary = "총회별 전자위임장 목록 조회", description = "특정 총회에 제출된 모든 전자위임장 목록을 조회합니다.")
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<ElectronicProxyDto>> getProxiesByMeetingId(@PathVariable Long meetingId) {
        List<ElectronicProxyDto> proxies = electronicProxyService.getProxiesByMeetingId(meetingId);
        return ResponseEntity.ok(proxies);
    }

    // --- 👇 [추가된 부분] 위임자별 조회 기능 ---
    @Operation(summary = "위임자별 전자위임장 목록 조회", description = "특정 위임 대상자(delegate)에게 위임된 모든 전자위임장 목록을 조회합니다.")
    @GetMapping("/delegate/{delegateId}")
    public ResponseEntity<List<ElectronicProxyDto>> getProxiesByDelegateId(@PathVariable Long delegateId) {
        List<ElectronicProxyDto> proxies = electronicProxyService.getProxiesByDelegateId(delegateId);
        return ResponseEntity.ok(proxies);
    }
    // --- [추가된 부분] ---

    @Operation(summary = "전자위임장 상태 변경", description = "전자위임장의 상태를 '승인' 또는 '반려'로 변경합니다.")
    @PatchMapping("/{proxyId}/status")
    public ResponseEntity<ElectronicProxyDto> updateProxyStatus(
            @PathVariable Long proxyId,
            @RequestBody UpdateProxyStatusRequest request) {
        ElectronicProxyDto updatedProxy = electronicProxyService.updateProxyStatus(
                proxyId, request.getStatus(), request.getRejectionReason());
        return ResponseEntity.ok(updatedProxy);
    }

    @Operation(summary = "전자위임장 삭제", description = "특정 ID의 전자위임장을 삭제합니다.")
    @DeleteMapping("/{proxyId}")
    public ResponseEntity<Void> deleteProxy(@PathVariable Long proxyId) {
        electronicProxyService.deleteProxy(proxyId);
        return ResponseEntity.noContent().build();
    }
}
