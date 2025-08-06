package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.SplitVoteDto;
import com.ssafy.uisadang.backend.service.SplitVoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "의결권 불통일 행사", description = "불통일 의결권 신청 및 관리 API")
@RestController
@RequestMapping("/v1/split-vote-file") // 기본 경로는 복수형으로 수정
@RequiredArgsConstructor
public class SplitVoteController {

    private final SplitVoteService splitVoteService;

    @Operation(summary = "불통일 의결권 신청 생성", description = "새로운 불통일 의결권 행사를 신청합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "신청 생성 성공",
                    content = @Content(schema = @Schema(implementation = SplitVoteDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 데이터"),
            @ApiResponse(responseCode = "404", description = "관련된 총회 또는 안건을 찾을 수 없음")
    })
    @PostMapping
    public ResponseEntity<SplitVoteDto> create(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "생성할 신청 데이터", required = true)
            @RequestBody SplitVoteDto dto) {
        SplitVoteDto createdDto = splitVoteService.createSplitVote(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDto);
    }

    @Operation(summary = "ID로 신청 단건 조회", description = "ID로 특정 불통일 의결권 신청 정보를 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "신청을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<SplitVoteDto> getById(
            @Parameter(description = "조회할 신청의 ID", required = true)
            @PathVariable Long id) {
        SplitVoteDto dto = splitVoteService.getSplitVoteById(id);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "총회별 신청 목록 조회", description = "특정 총회(Meeting) ID에 해당하는 모든 신청 목록을 조회합니다.")
    @ApiResponses(@ApiResponse(responseCode = "200", description = "조회 성공"))
    @GetMapping("/by-meeting/{meetingId}") // 고유한 경로: /by-meeting/{meetingId}
    public ResponseEntity<List<SplitVoteDto>> getByMeetingId(
            @Parameter(description = "조회할 총회의 ID", required = true)
            @PathVariable Long meetingId) { // @RequestParam -> @PathVariable
        List<SplitVoteDto> dtoList = splitVoteService.getSplitVotesByMeetingId(meetingId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "안건별 신청 목록 조회", description = "특정 안건(Agenda) ID에 해당하는 모든 신청 목록을 조회합니다.")
    @ApiResponses(@ApiResponse(responseCode = "200", description = "조회 성공"))
    @GetMapping("/by-agenda/{agendaId}") // 고유한 경로: /by-agenda/{agendaId}
    public ResponseEntity<List<SplitVoteDto>> getByAgendaId(
            @Parameter(description = "조회할 안건의 ID", required = true)
            @PathVariable Long agendaId) { // @RequestParam -> @PathVariable
        List<SplitVoteDto> dtoList = splitVoteService.getSplitVotesByAgendaId(agendaId);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "주주별 신청 목록 조회", description = "특정 주주 번호에 해당하는 모든 신청 목록을 조회합니다.")
    @ApiResponses(@ApiResponse(responseCode = "200", description = "조회 성공"))
    @GetMapping("/by-juju/{jujuNum}") // 고유한 경로: /by-juju/{jujuNum}
    public ResponseEntity<List<SplitVoteDto>> getByJujuNum(
            @Parameter(description = "조회할 주주의 번호", required = true)
            @PathVariable String jujuNum) { // @RequestParam -> @PathVariable
        List<SplitVoteDto> dtoList = splitVoteService.getSplitVotesByJujuNum(jujuNum);
        return ResponseEntity.ok(dtoList);
    }

    @Operation(summary = "총회/주주별 단일 신청 조회", description = "특정 총회에서 특정 주주가 신청한 단일 건을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공"),
            @ApiResponse(responseCode = "404", description = "해당하는 신청을 찾을 수 없음")
    })
    @GetMapping(params = {"meetingId", "jujuNum"})
    public ResponseEntity<SplitVoteDto> getByMeetingAndJuju(
            @Parameter(description = "조회할 총회의 ID", required = true) @RequestParam Long meetingId,
            @Parameter(description = "조회할 주주의 번호", required = true) @RequestParam String jujuNum) {
        SplitVoteDto dto = splitVoteService.getSplitVoteByMeetingAndJuju(meetingId, jujuNum);
        return ResponseEntity.ok(dto);
    }

    @Operation(summary = "신청 상태 변경", description = "특정 신청의 상태를 '승인' 또는 '반려'로 변경합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "상태 변경 성공"),
            @ApiResponse(responseCode = "400", description = "잘못된 상태 값 요청"),
            @ApiResponse(responseCode = "404", description = "상태를 변경할 신청을 찾을 수 없음")
    })
    @PatchMapping("/{id}/status")
    public ResponseEntity<SplitVoteDto> updateStatus(
            @Parameter(description = "상태를 변경할 신청의 ID", required = true) @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {
        SplitVoteDto updatedDto = splitVoteService.updateSplitVoteStatus(id, request.getStatus(), request.getRejectionReason());
        return ResponseEntity.ok(updatedDto);
    }

    @Operation(summary = "신청 삭제", description = "ID로 특정 불통일 의결권 신청을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공 (콘텐츠 없음)"),
            @ApiResponse(responseCode = "404", description = "삭제할 신청을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "삭제할 신청의 ID", required = true) @PathVariable Long id) {
        splitVoteService.deleteSplitVote(id);
        return ResponseEntity.noContent().build();
    }


    /**
     * 상태 변경 요청을 받기 위한 내부 DTO 클래스
     */
    @Getter
    @Setter
    static class StatusUpdateRequest {
        @Schema(description = "변경할 새로운 상태", example = "승인", requiredMode = Schema.RequiredMode.REQUIRED)
        private String status;
        @Schema(description = "반려 시 필요한 반려 사유", example = "서류 미비")
        private String rejectionReason;
    }
}
