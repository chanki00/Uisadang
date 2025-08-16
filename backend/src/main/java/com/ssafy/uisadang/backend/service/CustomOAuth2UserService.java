package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.oauth2.*;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final MemberRepository mRepo;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {

        System.out.println("loadUser 실행됨");

        OAuth2User oAuth2User = super.loadUser(userRequest);
        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        OAuth2Response oAuth2Response = null;

        if (registrationId.equals("kakao")) {
            oAuth2Response = new KakaoResponse(oAuth2User.getAttributes());
        }
        else if (registrationId.equals("naver")) {
            oAuth2Response = new NaverResponse(oAuth2User.getAttributes());
        }
        else if (registrationId.equals("google")) {
            System.out.println("구글: " + oAuth2User.getAttributes());
            oAuth2Response = new GoogleResponse(oAuth2User.getAttributes());
        }

        System.out.println(oAuth2Response.toString());

        String provider = userRequest.getClientRegistration().getRegistrationId();
        String providerId = oAuth2Response.getProviderId();
        String name =  oAuth2Response.getName();
        String email = null;
        if (!provider.equals("kakao")) {
            email = oAuth2Response.getEmail();
        }
        String uuid = provider + "_" + providerId;

        Optional<Member> existing = mRepo.findByUuid(uuid);
//        if (provider.equals("naver")) {
//            existing = mRepo.findByEmail(email);
//        }
//        else {
//        }


        if (existing.isEmpty()) {
            System.out.println("멤버 넣는중");
            Member member = new Member();
            member.setUuid(uuid);
            member.setName(name);
            if (email != null) {
                member.setEmail(email);
            }
            member.setProvider(provider);
            MemberDto saved = new MemberDto(mRepo.save(member));

            return new CustomOAuth2User(saved.getId(), saved.getName(), saved.getRole().code(), oAuth2User.getAttributes());
        }

        MemberDto memberDto = new MemberDto(existing.get());
        return new CustomOAuth2User(memberDto.getId(), memberDto.getName(), memberDto.getRole().code(), oAuth2User.getAttributes());
    }
}
