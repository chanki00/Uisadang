package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AgendaJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.AgendaJujuId;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.AgendaJujuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "안건 주주", description = "안건 주주 API")
@RestController
@RequestMapping("/v1/agenda/juju")
@RequiredArgsConstructor
public class AgendaJujuController {
    private final AgendaJujuService agendaJujuService;

    @Operation(summary = "안건 주주 생성", description = """
            총회 참여 시 안건 주주 생성<br>
            meetingId, memberId, jujuNum 3개를 json 형태로 전달
            """)
    @PostMapping
    public ResponseEntity<List<AgendaJujuDto>> createAgendaJuju(@RequestBody AgendaJujuCreateRequest request) {
        List<AgendaJujuDto> saved = agendaJujuService.saveAgendaJuju(request);

        return ResponseEntity.ok(saved);
    }

    @Operation(summary = "안건 주주 조회", description = """
    해당 총회에 대한 현재 로그인한 회원의 안건 주주 정보 조회<br>
    오른쪽 위 Authorize 누르고 로그인 후 발급 받은 AccessToken 입력 후 사용
    """)
    @GetMapping("/{meetingId}")
    public ResponseEntity<List<AgendaJujuDto>> findByMeetingIdAndMemberId(@PathVariable Long meetingId,
                                                               @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<AgendaJujuDto> ret = agendaJujuService.findByMeetingIdAndMemberId(meetingId, userDetails.getId());

        return ResponseEntity.ok(ret);
    }

    @Operation(summary = "안건 주주 목록 조회", description = "해당 총회에 대한 모든 안건 주주 목록 조회")
    @GetMapping("/all/{meetingId}")
    public ResponseEntity<List<AgendaJujuDto>> findAllByMeetingId(@PathVariable Long meetingId) {
        List<AgendaJujuDto> ret = agendaJujuService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(ret);
    }

    @Operation(summary = "안건 주주 목록 조회", description = """
            총회 id와 주주번호로 조회<br>
            json에는 jujuNum 데이터 담기
        """)
    @PostMapping("/{meetingId}")
    public ResponseEntity<List<AgendaJujuDto>> findByMeetingIdAndJujuNum(@PathVariable Long meetingId,
                                                                         @RequestBody AgendaJujuRequest request) {
        List<AgendaJujuDto> ret = agendaJujuService.findAllByMeetingIdAndJujuNum(meetingId, request.getJujuNum());

        return ResponseEntity.ok(ret);
    }

    @Operation(summary = "안건 주주 투표 여부 업데이트", description = "안건 주주 투표 여부 업데이트")
    @PostMapping("/member/{memberId}/meeting/{meetingId}/agenda/{agendaId}")
    public ResponseEntity<AgendaJujuDto> updateAgendaJujuVote(@PathVariable Long memberId,
                                                              @PathVariable Long meetingId,
                                                              @PathVariable Long agendaId,
                                                              @RequestBody AgendaJujuUpdateRequest request) {
        AgendaJujuId id = new AgendaJujuId(memberId, meetingId, agendaId);
        AgendaJujuDto updated = agendaJujuService.updateAgendaJuju(id, request);

        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "안건 주주 삭제", description = "안건 주주 삭제")
    @DeleteMapping("/member/{memberId}/meeting/{meetingId}/agenda/{agendaId}")
    public ResponseEntity<AgendaJujuDto> updateAgendaJujuVote(@PathVariable Long memberId,
                                                              @PathVariable Long meetingId,
                                                              @PathVariable Long agendaId) {
        AgendaJujuId id = new AgendaJujuId(memberId, meetingId, agendaId);
        agendaJujuService.deleteAgendaJuju(id);

        return ResponseEntity.ok().build();
    }

}
