package com.ssafy.uisadang.backend.oauth2;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomUserDetails {
    private Long id;
    private String name;
    private String role;
}
