package com.ssafy.uisadang.backend.security;

import lombok.Getter;
import lombok.Setter;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;

@Getter
public class UserAuthentication extends UsernamePasswordAuthenticationToken {

    private final Long id;
    private final String name;
    private final String role;

    // 사용자 인증 객체 생성
    public UserAuthentication(Long id, String name, String role, Object principal, Object credentials, Collection<? extends GrantedAuthority> authorities) {
        super(principal, credentials, authorities);
        this.id = id;
        this.name = name;
        this.role = role;
    }
}