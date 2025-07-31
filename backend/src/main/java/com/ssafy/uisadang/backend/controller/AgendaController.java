package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AgendaDto;
import com.ssafy.uisadang.backend.service.AgendaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/agenda")
public class AgendaController {

    private final AgendaService agendaService;

    @Autowired
    public AgendaController(AgendaService agendaService) {
        this.agendaService = agendaService;
    }

    /**
     * 안건 생성
     */
    @PostMapping
    public ResponseEntity<AgendaDto> createAgenda(@RequestBody AgendaDto agendaDto) {
        AgendaDto created = agendaService.createAgenda(agendaDto);
        return ResponseEntity.ok(created);
    }

    /**
     * 안건 단건 조회
     */
    @GetMapping("/{id}")
    public ResponseEntity<AgendaDto> getAgenda(@PathVariable Long id) {
        AgendaDto agenda = agendaService.getAgenda(id);
        return ResponseEntity.ok(agenda);
    }

    /**
     * 전체 안건 목록 조회
     */
    @GetMapping
    public ResponseEntity<List<AgendaDto>> getAllAgendas() {
        List<AgendaDto> agendas = agendaService.getAllAgendas();
        return ResponseEntity.ok(agendas);
    }

    /**
     * 특정 총회(meetingId)의 안건 목록 조회
     */
    @GetMapping("/meeting/{meetingId}")
    public ResponseEntity<List<AgendaDto>> getAgendasByMeetingId(@PathVariable Long meetingId) {
        List<AgendaDto> agendas = agendaService.getAgendasByMeetingId(meetingId);
        return ResponseEntity.ok(agendas);
    }

    /**
     * 안건 업데이트
     */
    @PutMapping("/{id}")
    public ResponseEntity<AgendaDto> updateAgenda(@PathVariable Long id, @RequestBody AgendaDto agendaDto) {
        agendaDto.setId(id);
        AgendaDto updated = agendaService.updateAgenda(agendaDto);
        return ResponseEntity.ok(updated);
    }

    /**
     * 안건 삭제
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAgenda(@PathVariable Long id) {
        agendaService.deleteAgenda(id);
        return ResponseEntity.noContent().build();
    }
}
