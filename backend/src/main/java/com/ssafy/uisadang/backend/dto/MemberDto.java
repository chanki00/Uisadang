package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.UserRole;
import com.ssafy.uisadang.backend.domain.Member;
import lombok.*;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class MemberDto {
    private Long id;
    private String uuid;
    private String name;
    private String email;
    private String provider;
    private UserRole role;
    private LocalDateTime createdAt;

    public MemberDto(Member member) {
        this.id = member.getId();
        this.uuid = member.getUuid();
        this.name = member.getName();
        this.email = member.getEmail();
        this.provider = member.getProvider();
        this.role = member.getRole();
        this.createdAt = member.getCreatedAt();
    }

}

