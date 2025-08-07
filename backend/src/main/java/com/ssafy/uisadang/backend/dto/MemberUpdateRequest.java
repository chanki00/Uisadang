package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.UserRole;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MemberUpdateRequest {
    private String name;
    private UserRole role;
}
