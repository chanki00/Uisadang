package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.AgendaJujuCreateRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuDto;
import com.ssafy.uisadang.backend.dto.AgendaJujuRequest;
import com.ssafy.uisadang.backend.dto.AgendaJujuUpdateRequest;
import com.ssafy.uisadang.backend.id.AgendaJujuId;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.service.AgendaJujuService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    @GetMapping("/{meetingId}")
    public ResponseEntity<List<AgendaJujuDto>> findByMeetingIdAndMemberId(@PathVariable Long meetingId,
                                                               @AuthenticationPrincipal CustomOAuth2User userDetails) {
        List<AgendaJujuDto> ret = agendaJujuService.findByMeetingIdAndMemberId(meetingId, userDetails.getId());

        return ResponseEntity.ok(ret);
    }

    @GetMapping("/all/{meetingId}")
    public ResponseEntity<List<AgendaJujuDto>> findAllByMeetingId(@PathVariable Long meetingId) {
        List<AgendaJujuDto> ret = agendaJujuService.findAllByMeetingId(meetingId);

        return ResponseEntity.ok(ret);
    }

    @PostMapping("/{meetingId}")
    public ResponseEntity<List<AgendaJujuDto>> findByMeetingIdAndJujuNum(@PathVariable Long meetingId,
                                                                         @RequestBody AgendaJujuRequest request) {
        List<AgendaJujuDto> ret = agendaJujuService.findAllByMeetingIdAndJujuNum(meetingId, request.getJujuNum());

        return ResponseEntity.ok(ret);
    }

    @PostMapping("/member/{memberId}/meeting/{meetingId}/agenda/{agendaId}")
    public ResponseEntity<AgendaJujuDto> updateAgendaJujuVote(@PathVariable Long memberId,
                                                              @PathVariable Long meetingId,
                                                              @PathVariable Long agendaId,
                                                              @RequestBody AgendaJujuUpdateRequest request) {
        AgendaJujuId id = new AgendaJujuId(memberId, meetingId, agendaId);
        AgendaJujuDto updated = agendaJujuService.updateAgendaJuju(id, request);

        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/member/{memberId}/meeting/{meetingId}/agenda/{agendaId}")
    public ResponseEntity<AgendaJujuDto> updateAgendaJujuVote(@PathVariable Long memberId,
                                                              @PathVariable Long meetingId,
                                                              @PathVariable Long agendaId) {
        AgendaJujuId id = new AgendaJujuId(memberId, meetingId, agendaId);
        agendaJujuService.deleteAgendaJuju(id);

        return ResponseEntity.ok().build();
    }

}
