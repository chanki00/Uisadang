package com.ssafy.uisadang.backend.oauth2;

public interface OAuth2Response {
    String getProvider(); // naver, google, kakao
    String getProviderId(); // 소셜 제공자의 유저 고유 ID
    String getEmail();
    String getName();
}
