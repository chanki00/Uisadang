package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.domain.Vote;
import com.ssafy.uisadang.backend.domain.VoteResult;
import com.ssafy.uisadang.backend.dto.MyAgendaResponse;
import com.ssafy.uisadang.backend.dto.VoteResultDto;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import com.ssafy.uisadang.backend.service.VoteService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "투표 조회", description = "투표 조회 API")
@RestController
@RequestMapping("/v1/vote")
@RequiredArgsConstructor
public class VoteController {

    private final VoteService voteService;

    @GetMapping("/myagenda/{meetingId}")
    public ResponseEntity<List<MyAgendaResponse>> findByMemberIdAndAgendaId(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                                @PathVariable Long meetingId) {

        System.out.println("내 안건 조회");
        List<MyAgendaResponse> myAgenda = voteService.findMyAgenda(userDetails.getId(), meetingId);

        return ResponseEntity.ok(myAgenda);
    }

    @GetMapping("/result/{agendaId}")
    public ResponseEntity<?> getResult(@PathVariable Long agendaId) {
        System.out.println("투표결과 조회");
        VoteResult voteResult = voteService.findVoteResultByAgendaId(agendaId);

        return ResponseEntity.ok(new VoteResultDto(voteResult));
    }
}
