package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MeetingJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.MeetingJujuDto;
import com.ssafy.uisadang.backend.service.MeetingJujuService;
import io.swagger.v3.oas.annotations.Operation;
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

    @Operation(summary = "총회 주주 생성", description = "총회 참여 시 총회 주주 생성")
    @PostMapping
    public ResponseEntity<MeetingJujuDto> createMeetingJuju(@RequestBody MeetingJujuCreateRequest meetingJujuCreateRequest){

        System.out.println(meetingJujuCreateRequest.getMeetingId());
        System.out.println(meetingJujuCreateRequest.getMemberId());


        MeetingJujuDto saved = meetingJujuService.saveMeetingJuju(meetingJujuCreateRequest);

        return ResponseEntity.ok(saved);
    }

    @Operation(summary = "총회 주주 조회", description = """
    해당 총회에 대한 현재 로그인한 회원의 총회 주주 정보 조회<br>
    오른쪽 위 Authorize 누르고 로그인 후 발급 받은 AccessToken 입력 후 사용
    """)
    @GetMapping("/{meetingId}") // 로그인한 상태에서 현재 총회 주주 정보 가져오기
    public ResponseEntity<MeetingJujuDto> findMeetingJujuById(@AuthenticationPrincipal Long id,
                                                              @PathVariable Long meetingId){
        System.out.println("멤버: " + id);
        System.out.println("미팅: " + meetingId);

        MeetingJujuDto byMeetingIdAndMemberId = meetingJujuService.findByMeetingIdAndMemberId(id, meetingId);
        return ResponseEntity.ok(byMeetingIdAndMemberId);
    }

    @Operation(summary = "총회 주주 목록 조회", description = "해당 총회에 대한 모든 총회 주주 목록 조회")
    @GetMapping("/all/{meeting_id}")
    public ResponseEntity<List<MeetingJujuDto>> findAllMeetingJuju(@PathVariable Long meeting_id){
        List<MeetingJujuDto> ret =  meetingJujuService.findAllMeetingJujuByMeetingId(meeting_id);
        return ResponseEntity.ok().body(ret);
    }
}
