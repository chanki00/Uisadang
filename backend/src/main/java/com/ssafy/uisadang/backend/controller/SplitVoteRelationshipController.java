package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.domain.SplitVoteRelationship;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.dto.SplitVoteRelationshipDto;
import com.ssafy.uisadang.backend.dto.SplitVoteRequest;
import com.ssafy.uisadang.backend.service.SplitVoteRelationshipService;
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

@Tag(name = "불통일 행사 관계", description = "불통일 행사 관계 API")
@RestController
@RequestMapping("/v1/split-vote")
@RequiredArgsConstructor
public class SplitVoteRelationshipController {

    private final SplitVoteRelationshipService svrService;

    @Operation(summary = "의결권 불통일 행사 관계 조회", description = """
            특정 총회와 관련된 모든 의결권 불통일 행사 관계를 조회.
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ProxyRelationshipDto.class)))),
            @ApiResponse(responseCode = "404", description = "해당 미팅 찾을 수 없음")
    })
    @GetMapping("/{meetingId}")
    public ResponseEntity<List<SplitVoteRelationshipDto>> getSplitVoteRelationshipByMeetingId(@PathVariable Long meetingId) {
        List<SplitVoteRelationshipDto> splitVoteRelationshipList = svrService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(splitVoteRelationshipList);
    }

    @Operation(summary = "의결권 불통일 행사 관계 조회", description = """
            특정 총회 및 주주번호와 관련된 모든 의결권 불통일 행사 관계를 조회.<br>
            주주번호는 body에 담아서 보내야 함 (jujuNum)
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ProxyRelationshipDto.class)))),
            @ApiResponse(responseCode = "404", description = "해당 미팅 찾을 수 없음")
    })
    @PostMapping("/{meetingId}/filter")
    public ResponseEntity<List<SplitVoteRelationshipDto>> getSplitVoteRelationshipByFilter(@PathVariable Long meetingId,
                                                                                           @RequestBody SplitVoteRequest request) {
        List<SplitVoteRelationshipDto> allByFilter = svrService.findAllByFilter(meetingId, request);

        return ResponseEntity.ok(allByFilter);
    }

    @Operation(summary = "의결권 불통일 행사 관계 생성", description = """
            의결권 불통일 행사 파일 id를 받아 의결권 불통일 행사 관계를 생성.
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "생성 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ProxyRelationshipDto.class)))),
            @ApiResponse(responseCode = "404", description = "해당 파일 찾을 수 없음")
    })
    @PostMapping("/{splitVoteId}")
    public ResponseEntity<SplitVoteRelationshipDto> createRelationship(@PathVariable Long splitVoteId) {
        SplitVoteRelationshipDto splitVoteRelationshipDto = svrService.saveSplitVoteRelationship(splitVoteId);

        return ResponseEntity.ok(splitVoteRelationshipDto);
    }

    @Operation(summary = "의결권 불통일 행사 관계 삭제", description = """
            의결권 불통일 행사 파일 id를 받아 의결권 불통일 행사 관계를 삭제.
            """)
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "삭제 성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ProxyRelationshipDto.class)))),
    })
    @DeleteMapping("/{splitVoteId}")
    public ResponseEntity<Void> deleteRelationship(@PathVariable Long splitVoteId) {
        svrService.deleteSplitVoteRelationship(splitVoteId);

        return ResponseEntity.ok().build();
    }
}
