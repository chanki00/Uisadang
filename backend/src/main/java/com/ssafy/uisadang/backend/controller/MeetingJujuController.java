package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MeetingJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.MeetingJujuDto;
import com.ssafy.uisadang.backend.dto.MeetingJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.MeetingJujuId;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.MeetingJujuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@Tag(name = "총회 주주", description = "총회 주주 API")
@RestController
@RequestMapping("/v1/meeting/juju")
@RequiredArgsConstructor
public class MeetingJujuController {
    private final MeetingJujuService meetingJujuService;

    @Operation(summary = "총회 주주 생성", description = """
            총회 참여 시 총회 주주 생성<br>
            meetingId, memberId, jujuNum 3개를 json 형태로 전달
            """)
    @PostMapping
    public ResponseEntity<MeetingJujuDto> createMeetingJuju(@RequestBody MeetingJujuCreateRequest meetingJujuCreateRequest){

        MeetingJujuDto saved = meetingJujuService.saveMeetingJuju(meetingJujuCreateRequest);

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/{meetingId}/approve-apply")
    public ResponseEntity<?> approveMeetingJuju(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                @PathVariable Long meetingId) {
        int createdCount = meetingJujuService.applyApprovedForMeeting(meetingId, userDetails.getId());

        return ResponseEntity.ok(java.util.Map.of(
                "meetingId", meetingId,
                "memberId", userDetails.getId(),
                "createdOrUpdated", createdCount
        ));
    }

    @Operation(summary = "총회 주주 조회", description = """
    해당 총회에 대한 현재 로그인한 회원의 총회 주주 정보 조회<br>
    오른쪽 위 Authorize 누르고 로그인 후 발급 받은 AccessToken 입력 후 사용
    """)
    @GetMapping("/{meetingId}") // 로그인한 상태에서 현재 총회 주주 정보 가져오기
    public ResponseEntity<MeetingJujuDto> findMeetingJujuById(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                              @PathVariable Long meetingId){
        System.out.println("멤버: " + userDetails.getId());
        System.out.println("미팅: " + meetingId);

        MeetingJujuDto byMeetingIdAndMemberId = meetingJujuService.findByMeetingIdAndMemberId(meetingId, userDetails.getId());

        if (byMeetingIdAndMemberId == null){
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(byMeetingIdAndMemberId);
    }

    @Operation(summary = "총회 주주 목록 조회", description = "해당 총회에 대한 모든 총회 주주 목록 조회")
    @GetMapping("/all/{meetingId}")
    public ResponseEntity<List<MeetingJujuDto>> findAllMeetingJuju(@PathVariable Long meetingId){
        List<MeetingJujuDto> ret =  meetingJujuService.findAllMeetingJujuByMeetingId(meetingId);
        return ResponseEntity.ok().body(ret);
    }

    @Operation(summary = "총회 주주 발언권 수정", description = """
                 meetingId, memberId, jujuNum, voice(boolean) 4개를 json형태로 전달<br>
                 발언권 수정 -> voice는 true 또는 false
            """)
    @PostMapping("/voice")
    public ResponseEntity<MeetingJujuDto> updateMeetingJujuVoice(@RequestBody MeetingJujuUpdateRequest request){
        MeetingJujuId id = new  MeetingJujuId(request.getMemberId(), request.getMeetingId());
        MeetingJujuDto updated = meetingJujuService.updateMeetingJujuVoice(id, request);

        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "총회 주주 삭제", description = "memberId와 meetingId를 전달받아 총회 주주 삭제")
    @DeleteMapping("/member/{memberId}/meeting/{meetingId}")
    public ResponseEntity<Void> deleteMeetingJuju(@PathVariable Long memberId, @PathVariable Long meetingId){
        MeetingJujuId id = new MeetingJujuId(memberId, meetingId);
        meetingJujuService.deleteMeetingJuju(id);

        return ResponseEntity.ok().build();
    }
}
