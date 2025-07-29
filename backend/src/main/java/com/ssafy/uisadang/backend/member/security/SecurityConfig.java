package com.ssafy.uisadang.backend.member.security;

import com.ssafy.uisadang.backend.member.oauth2.serviceImpl.GoogleOAuth2ServiceImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final GoogleOAuth2ServiceImpl googleOAuth2Service; // 생성자 주입 (권장)

    public SecurityConfig(GoogleOAuth2ServiceImpl googleOAuth2Service) {
        this.googleOAuth2Service = googleOAuth2Service;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/api/oauth2/google").authenticated() // antMatchers → requestMatchers
                        .anyRequest().permitAll()
                )
                .oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo
                                .userService(googleOAuth2Service)
                        )
                );

        return http.build();
    }
}
