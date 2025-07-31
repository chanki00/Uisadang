package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MeetingDto;
import com.ssafy.uisadang.backend.service.MeetingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@Tag(name = "총회", description = "총회 관련 API")
@RestController
@RequestMapping("api/v1/meetings")
@RequiredArgsConstructor
public class MeetingController {

    private final MeetingService meetingService;

    // 1. 총회 생성
    @PostMapping
    public ResponseEntity<MeetingDto> create(@RequestBody MeetingDto dto) {
        MeetingDto created = meetingService.createMeeting(dto);
        return ResponseEntity.ok(created);
    }

    // 2. 총회 단건 조회
    @GetMapping("/{id}")
    public ResponseEntity<MeetingDto> get(@PathVariable("id") Long id) {
        MeetingDto dto = meetingService.getMeeting(id);
        return ResponseEntity.ok(dto);
    }

    // 3. 전체 총회 목록 조회
    @GetMapping("/all")
    public ResponseEntity<List<MeetingDto>> getAll() {
        List<MeetingDto> list = meetingService.getAllMeetings();
        return ResponseEntity.ok(list);
    }

    // 4. 총회 수정
    @PutMapping("/{id}")
    public ResponseEntity<MeetingDto> update(@PathVariable("id") Long id, @RequestBody MeetingDto dto) {
        dto.setMeetingId(id);
        MeetingDto updated = meetingService.updateMeeting(dto);
        return ResponseEntity.ok(updated);
    }

    // 5. 총회 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.noContent().build();
    }

    // 6. 가까운 미래 총회 n개 조회 (ex: /general-meetings/upcoming?count=10)
    @GetMapping("/upcoming")
    public ResponseEntity<List<MeetingDto>> getUpcoming(@RequestParam(defaultValue = "10") int count) {
        List<MeetingDto> list = meetingService.getUpcomingMeetings(count);
        return ResponseEntity.ok(list);
    }
}
