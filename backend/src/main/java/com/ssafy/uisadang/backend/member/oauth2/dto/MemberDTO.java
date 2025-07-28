package com.ssafy.uisadang.backend.member.oauth2.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MemberDTO {
    private String uuid;
    private String name;
    private String email;
    private String provider;
    private LocalDateTime createdAt;
}
