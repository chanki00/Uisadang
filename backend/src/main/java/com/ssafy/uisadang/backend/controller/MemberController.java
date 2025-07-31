package com.ssafy.uisadang.backend.controller;

import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;
import com.ssafy.uisadang.backend.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/member")
@RequiredArgsConstructor
public class MemberController {
    private final MemberService mService;

    @GetMapping("/{id}")
    public ResponseEntity<MemberDto> findMemberById(@PathVariable Long id){
        Optional<MemberDto> member = mService.findById(id);

        System.out.println("멤버조회");

        return ResponseEntity.of(member);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<MemberDto> updateMember(@PathVariable Long id, @RequestBody MemberUpdateRequest request){
        MemberDto updated = mService.updateMember(id, request);

        return ResponseEntity.ok(updated);
    }
}
