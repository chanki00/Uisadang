package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MeetingJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.MeetingJujuDto;
import com.ssafy.uisadang.backend.service.MeetingJujuService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/v1/juju")
@RequiredArgsConstructor
public class MeetingJujuController {
    private final MeetingJujuService meetingJujuService;

    @PostMapping
    public ResponseEntity<MeetingJujuDto> createMeetingJuju(@RequestBody MeetingJujuCreateRequest meetingJujuCreateRequest){

        System.out.println(meetingJujuCreateRequest.getMeetingId());
        System.out.println(meetingJujuCreateRequest.getMemberId());


        MeetingJujuDto saved = meetingJujuService.saveMeetingJuju(meetingJujuCreateRequest);

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{meetingId}") // 로그인한 상태에서 현재 총회 주주 정보 가져오기
    public ResponseEntity<MeetingJujuDto> findMeetingJujuById(@AuthenticationPrincipal Long id,
                                                              @PathVariable Long meetingId){
        System.out.println("멤버: " + id);
        System.out.println("미팅: " + meetingId);

        MeetingJujuDto byMeetingIdAndMemberId = meetingJujuService.findByMeetingIdAndMemberId(id, meetingId);
        return ResponseEntity.ok(byMeetingIdAndMemberId);
    }

    @GetMapping("/all/{meeting_id}")
    public ResponseEntity<List<MeetingJujuDto>> findAllMeetingJuju(@PathVariable Long meeting_id){
        List<MeetingJujuDto> ret =  meetingJujuService.findAllMeetingJujuByMeetingId(meeting_id);
        return ResponseEntity.ok().body(ret);
    }
}
