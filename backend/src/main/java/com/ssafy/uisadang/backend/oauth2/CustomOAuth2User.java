package com.ssafy.uisadang.backend.oauth2;

import com.ssafy.uisadang.backend.dto.MemberDto;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.Collections;
import java.util.Map;

@Getter
@RequiredArgsConstructor
public class CustomOAuth2User implements OAuth2User, UserDetails {

//    private final MemberDto memberDto;
    private final Long id;
    private final String name;
    private final String role;
    private final Map<String, Object> attributes;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // MemberDto의 role이 null이 아니면 ROLE_ 접두사 붙여서 반환
        if (role != null) {
            return Collections.singletonList(
                    new SimpleGrantedAuthority("ROLE_" + role)
            );
        }
        // role이 null이면 빈 리스트 반환 (최소한 null 반환은 안 됨)
        return Collections.emptyList();
    }

    @Override
    public String getPassword() {
        return null;
    }

    @Override
    public String getUsername() {
        return name;
    }

    @Override
    public String getName() {
        return name;
    }

    public Long getId() {
        return id;
    }
}
