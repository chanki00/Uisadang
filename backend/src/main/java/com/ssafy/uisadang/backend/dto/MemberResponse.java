package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.UserRole;
import com.ssafy.uisadang.backend.domain.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberResponse {
    private Long id;
    private String name;
    private String email;
    private String provider;
    private UserRole role;
    private LocalDateTime createdAt;

    public MemberResponse(Member member) {
        this.id = member.getId();
        this.name = member.getName();
        this.email = member.getEmail();
        this.provider = member.getProvider();
        this.role = member.getRole();
        this.createdAt = member.getCreatedAt();
    }

    public MemberResponse(MemberDto memberDto) {
        this.id = memberDto.getId();
        this.name = memberDto.getName();
        this.email = memberDto.getEmail();
        this.provider = memberDto.getProvider();
        this.role = memberDto.getRole();
        this.createdAt = memberDto.getCreatedAt();
    }
}
