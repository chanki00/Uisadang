package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MeetingJujuDto;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.service.MeetingJujuService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/juju")
@RequiredArgsConstructor
public class JujuController {
    private final MeetingJujuService meetingJujuService;

    @PostMapping
    public ResponseEntity<MeetingJujuDto> createMeetingJuju(@RequestBody MeetingJujuDto meetingJujuDto){
        MeetingJujuDto saved = meetingJujuService.saveMeetingJuju(meetingJujuDto);
        return ResponseEntity.ok().body(saved);
    }

    @GetMapping //여기서 받는 id는 현재 로그인한 회원의 id -> 즉, member_id인디? -> 어케 하지...
    public ResponseEntity<MeetingJujuDto> findMeetingJujuById(@AuthenticationPrincipal Long id){
        return null;
    }

    @GetMapping
    public ResponseEntity<List<MeetingJujuDto>> findAllMeetingJuju(){
        List<MeetingJujuDto> ret =  meetingJujuService.findAllMeetingJuju();

        return ResponseEntity.ok().body(ret);
    }


}
