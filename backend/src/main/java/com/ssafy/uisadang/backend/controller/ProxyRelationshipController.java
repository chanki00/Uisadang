package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.service.ProxyRelationshipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "위임 관계", description = "위임 관계 API")
@RestController
@RequestMapping("/v1/proxy")
@RequiredArgsConstructor
public class ProxyRelationshipController {

    private final ProxyRelationshipService ProxyRelationshipService;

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

    @Operation(summary = "위임 관계 생성", description = """
            위임장 승인 시 위임 관계 생성
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ProxyRelationshipDto.class))),
            @ApiResponse(responseCode = "404", description = "위임 관계 생성 실패")
    })
    @PostMapping("/{electronicProxyId}")
    public ResponseEntity<ProxyRelationshipDto> createRelationship(@PathVariable Long electronicProxyId) {
        ProxyRelationshipDto proxyRelationshipDto = ProxyRelationshipService.saveProxyRelationship(electronicProxyId);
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
    @DeleteMapping("/{electronicProxyId}")
    public ResponseEntity<Void> deleteProxyRelationship(@PathVariable Long electronicProxyId) {
        ProxyRelationshipService.deleteProxyRelationship(electronicProxyId);

        return ResponseEntity.ok().build();
    }
}
