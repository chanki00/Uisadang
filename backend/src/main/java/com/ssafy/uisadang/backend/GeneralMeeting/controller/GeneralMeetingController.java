package com.ssafy.uisadang.backend.GeneralMeeting.controller;

import com.ssafy.uisadang.backend.GeneralMeeting.dto.GeneralMeetingDTO;
import com.ssafy.uisadang.backend.GeneralMeeting.service.GeneralMeetingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/general-meetings")
@RequiredArgsConstructor
public class GeneralMeetingController {

    private final GeneralMeetingService generalMeetingService;

    // 1. 총회 생성
    @PostMapping
    public ResponseEntity<GeneralMeetingDTO> create(@RequestBody GeneralMeetingDTO dto) {
        GeneralMeetingDTO created = generalMeetingService.createGeneralMeeting(dto);
        return ResponseEntity.ok(created);
    }

    // 2. 총회 단건 조회
    @GetMapping("/{id}")
    public ResponseEntity<GeneralMeetingDTO> get(@PathVariable("id") Long id) {
        GeneralMeetingDTO dto = generalMeetingService.getGeneralMeeting(id);
        return ResponseEntity.ok(dto);
    }

    // 3. 전체 총회 목록 조회
    @GetMapping("/all")
    public ResponseEntity<List<GeneralMeetingDTO>> getAll() {
        List<GeneralMeetingDTO> list = generalMeetingService.getAllGeneralMeetings();
        return ResponseEntity.ok(list);
    }

    // 4. 총회 수정
    @PutMapping("/{id}")
    public ResponseEntity<GeneralMeetingDTO> update(@PathVariable("id") Long id, @RequestBody GeneralMeetingDTO dto) {
        dto.setGeneralMeetingId(id);
        GeneralMeetingDTO updated = generalMeetingService.updateGeneralMeeting(dto);
        return ResponseEntity.ok(updated);
    }

    // 5. 총회 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        generalMeetingService.deleteGeneralMeeting(id);
        return ResponseEntity.noContent().build();
    }

    // 6. 가까운 미래 총회 n개 조회 (ex: /general-meetings/upcoming?count=10)
    @GetMapping("/upcoming")
    public ResponseEntity<List<GeneralMeetingDTO>> getUpcoming(@RequestParam(defaultValue = "10") int count) {
        List<GeneralMeetingDTO> list = generalMeetingService.getUpcomingGeneralMeetings(count);
        return ResponseEntity.ok(list);
    }
}
