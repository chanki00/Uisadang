package com.ssafy.uisadang.backend.dto;

import lombok.*;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class MemberDto {
    private String uuid;
    private String name;
    private String email;
    private String provider;
    private LocalDateTime createdAt;
}

