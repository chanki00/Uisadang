package com.ssafy.uisadang.backend.member.oauth2.service;

import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

@Service
public interface GoogleOAuth2Service {
    OAuth2User loadUser(OAuth2UserRequest userRequest);
}
