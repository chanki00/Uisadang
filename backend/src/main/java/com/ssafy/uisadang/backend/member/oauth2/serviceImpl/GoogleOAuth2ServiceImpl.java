package com.ssafy.uisadang.backend.member.oauth2.serviceImpl;

import com.ssafy.uisadang.backend.member.oauth2.entity.MemberEntity;
import com.ssafy.uisadang.backend.member.oauth2.repository.MemberRepository;
import com.ssafy.uisadang.backend.member.oauth2.service.GoogleOAuth2Service;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class GoogleOAuth2ServiceImpl extends DefaultOAuth2UserService implements GoogleOAuth2Service {

    private final MemberRepository memberRepository;

    @Autowired
    public GoogleOAuth2ServiceImpl(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        String provider = userRequest.getClientRegistration().getRegistrationId();
        // 구글에서 받아온 user info
        String name = (String) oAuth2User.getAttributes().get("name");
        String email = (String) oAuth2User.getAttributes().get("email");
        String uuid = (String) oAuth2User.getAttributes().get("sub");

        // DB에 이미 존재하지 않으면 저장, 존재하면 필요 시 정보 업데이트
        memberRepository.findById(uuid)
                .orElseGet(() -> memberRepository.save(
                        MemberEntity.builder()
                                    .uuid(provider +" "+ uuid)
                                    .name(name)
                                    .email(email)
                                    .provider(provider)
                                    .build()
                ));

        // 필요하다면 업데이트 로직 추가
        // memberRepository.findById(uuid).ifPresent(member -> {
        //     member.setName(name);
        //     member.setEmail(email);
        //     memberRepository.save(member);
        // });

        return oAuth2User;
    }
}
