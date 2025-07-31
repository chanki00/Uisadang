package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;
import com.ssafy.uisadang.backend.service.MemberService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@Tag(name = "회원", description = "회원 관련 API")
@RestController
@RequestMapping("/v1/member")
@RequiredArgsConstructor
public class MemberController {
    private final MemberService mService;

    @GetMapping
    public ResponseEntity<MemberDto> findMemberById(@AuthenticationPrincipal Long id){
        Optional<MemberDto> member = mService.findById(id);

        System.out.println(SecurityContextHolder.getContext().getAuthentication());


        System.out.println("멤버조회");

        return ResponseEntity.of(member);
//        return ResponseEntity.ok(null);
    }

    @PatchMapping
    public ResponseEntity<MemberDto> updateMember(@AuthenticationPrincipal Long id, @RequestBody MemberUpdateRequest request){
        MemberDto updated = mService.updateMember(id, request);

        return ResponseEntity.ok(updated);
    }
}
