package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.service.ProxyRelationshipService;
import com.ssafy.uisadang.backend.service.ProxyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "위임 관계", description = "위임 관계 API")
@RestController
@RequestMapping("/v1/proxy")
@RequiredArgsConstructor
public class ProxyRelationshipController {

    private final ProxyRelationshipService ProxyRelationshipService;
    private final ProxyService proxyService;

    @Operation(summary = "위임 관계 조회", description = """
            특정 총회와 관련된 모든 위임 관계를 조회.
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ProxyRelationshipDto.class)))),
            @ApiResponse(responseCode = "404", description = "해당 미팅 찾을 수 없음")
    })
    @GetMapping("/{meetingId}")
    public ResponseEntity<List<ProxyRelationshipDto>> getProxyRelationshipByMeetingId(@PathVariable Long meetingId) {
        List<ProxyRelationshipDto> proxyRelationshipList = ProxyRelationshipService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(proxyRelationshipList);
    }

    @GetMapping("/approval/{meetingId}/{memberId}")
    public ResponseEntity<?> getApprovalsByMemberId(@PathVariable Long meetingId, @PathVariable Long memberId) {
        boolean existsApproved = proxyService.existsByMeetingIdAndMemberIdAndStatus(
                meetingId, memberId, ProxyStatus.승인
        );

        if (existsApproved) {
            return ResponseEntity.ok(Map.of(
                    "meetingId", meetingId,
                    "memberId", memberId,
                    "approved", true
            ));
        } else {
            // 404 사용 시: 리소스 부재로 모델링
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "error", "APPROVAL_NOT_FOUND",
                            "message", "No approved proxy for the given meetingId and memberId",
                            "meetingId", meetingId,
                            "memberId", memberId
                    ));
        }
    }

    @Operation(summary = "승인된 jujuNum 목록 조회", description = """
            특정 총회(meetingId)와 회원(memberId)에 대해 상태가 '승인'인 위임장의 jujuNum 목록을 반환합니다.
            """)
    @GetMapping("/approval-list/{meetingId}/{memberId}")
    public ResponseEntity<?> getApprovedJujuNums(
            @PathVariable Long meetingId,
            @PathVariable Long memberId
    ) {
        List<String> jujuNums = proxyService.getApprovedJujuNums(meetingId, memberId);

        return ResponseEntity.ok(jujuNums);
    }

    @Operation(summary = "위임 관계 생성", description = """
            위임장 승인 시 위임 관계 생성
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ProxyRelationshipDto.class))),
            @ApiResponse(responseCode = "404", description = "위임 관계 생성 실패")
    })
    @PostMapping("/{proxyId}")
    public ResponseEntity<ProxyRelationshipDto> createRelationship(@PathVariable Long proxyId) {
        ProxyRelationshipDto proxyRelationshipDto = ProxyRelationshipService.saveProxyRelationship(proxyId);
        return ResponseEntity.ok(proxyRelationshipDto);
    }

    @Operation(summary = "위임 관계 삭제", description = """
            위임 관계 삭제
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ProxyRelationshipDto.class))),
            @ApiResponse(responseCode = "404", description = "위임 관계 삭제 실패")
    })
    @DeleteMapping("/{proxyId}")
    public ResponseEntity<Void> deleteProxyRelationship(@PathVariable Long proxyId) {
        ProxyRelationshipService.deleteProxyRelationship(proxyId);

        return ResponseEntity.ok().build();
    }
}
