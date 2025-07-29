package com.ssafy.uisadang.backend.member.security;

import com.ssafy.uisadang.backend.member.oauth2.serviceImpl.GoogleOAuth2ServiceImpl;
import com.ssafy.uisadang.backend.member.oauth2.serviceImpl.NaverOAuth2ServiceImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
// @EnableWebSecurity
public class SecurityConfig {

    private final GoogleOAuth2ServiceImpl googleOAuth2Service;
    private final NaverOAuth2ServiceImpl naverOAuth2Service;

    public SecurityConfig(GoogleOAuth2ServiceImpl googleOAuth2Service,
                          NaverOAuth2ServiceImpl naverOAuth2Service) {
        this.googleOAuth2Service = googleOAuth2Service;
        this.naverOAuth2Service = naverOAuth2Service;
    }

    // @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/api/oauth2/google", "/api/oauth2/naver").authenticated()
                        .anyRequest().permitAll()
                )
                .oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo
                                // provider마다 userService 분기. (람다 사용)
                                .userService(userRequest -> {
                                    String registrationId = userRequest.getClientRegistration().getRegistrationId();
                                    if ("google".equals(registrationId)) {
                                        return googleOAuth2Service.loadUser(userRequest);
                                    } else if ("naver".equals(registrationId)) {
                                        return naverOAuth2Service.loadUser(userRequest);
                                    } else {
                                        throw new IllegalArgumentException("Unknown provider: " + registrationId);
                                    }
                                })
                        )
                );

        return http.build();
    }
}
