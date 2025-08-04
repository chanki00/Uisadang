package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.service.AgendaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "안건", description = "안건 관련 API")
@RestController
@RequestMapping("/v1/agenda")
@RequiredArgsConstructor
public class AgendaController {

    private final AgendaService agendaService;

    /**
     * 안건 생성
     */
    @Operation(summary = "안건 생성", description = "새로운 안건을 생성합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "안건 생성 성공",
                    content = @Content(schema = @Schema(implementation = AgendaDto.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청")
    })
    @PostMapping
    public ResponseEntity<AgendaDto> createAgenda(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "생성할 안건 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = AgendaDto.class))
            )
            @RequestBody AgendaDto agendaDto) {
        AgendaDto created = agendaService.createAgenda(agendaDto);
        return ResponseEntity.ok(created);
    }

    /**
     * 안건 단건 조회
     */
    @Operation(summary = "안건 단건 조회", description = "안건의 ID를 통해 단일 안건을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AgendaDto.class))),
            @ApiResponse(responseCode = "404", description = "안건을 찾을 수 없음")
    })
    @GetMapping("/{id}")
    public ResponseEntity<AgendaDto> getAgenda(
            @Parameter(description = "조회할 안건의 ID", required = true, example = "1")
            @PathVariable Long id) {
        AgendaDto agenda = agendaService.getAgenda(id);
        return ResponseEntity.ok(agenda);
    }

    /**
     * 전체 안건 목록 조회
     */
    @Operation(summary = "전체 안건 목록 조회", description = "모든 안건 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AgendaDto.class)))
    })
    @GetMapping("/all")
    public ResponseEntity<List<AgendaDto>> getAllAgendas() {
        List<AgendaDto> agendas = agendaService.getAllAgendas();
        return ResponseEntity.ok(agendas);
    }

    /**
     * 특정 총회(meetingId)의 안건 목록 조회
     */
    @Operation(summary = "총회 별 안건 목록 조회", description = "특정 총회의 ID로 안건 목록을 조회합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = AgendaDto.class)))
    })
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<AgendaDto>> getAgendasByMeetingId(
            @Parameter(description = "총회 ID", required = true, example = "10")
            @PathVariable Long meetingId) {
        List<AgendaDto> agendas = agendaService.getAgendasByMeetingId(meetingId);
        return ResponseEntity.ok(agendas);
    }

    /**
     * 안건 업데이트
     */
    @Operation(summary = "안건 업데이트", description = "안건 ID에 해당하는 안건을 업데이트합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "업데이트 성공",
                    content = @Content(schema = @Schema(implementation = AgendaDto.class))),
            @ApiResponse(responseCode = "404", description = "업데이트할 안건을 찾을 수 없음")
    })
    @PutMapping("/{id}")
    public ResponseEntity<AgendaDto> updateAgenda(
            @Parameter(description = "업데이트할 안건의 ID", required = true, example = "1")
            @PathVariable Long id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "업데이트할 안건 데이터",
                    required = true,
                    content = @Content(schema = @Schema(implementation = AgendaDto.class))
            )
            @RequestBody AgendaDto agendaDto) {
        agendaDto.setId(id);
        AgendaDto updated = agendaService.updateAgenda(agendaDto);
        return ResponseEntity.ok(updated);
    }

    /**
     * 안건 삭제
     */
    @Operation(summary = "안건 삭제", description = "안건 ID에 해당하는 안건을 삭제합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "삭제 성공"),
            @ApiResponse(responseCode = "404", description = "삭제할 안건을 찾을 수 없음")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAgenda(
            @Parameter(description = "삭제할 안건의 ID", required = true, example = "1")
            @PathVariable Long id) {
        agendaService.deleteAgenda(id);
        return ResponseEntity.noContent().build();
    }
}
