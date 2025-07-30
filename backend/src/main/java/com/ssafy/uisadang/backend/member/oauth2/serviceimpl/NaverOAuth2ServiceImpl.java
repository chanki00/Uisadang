package com.ssafy.uisadang.backend.members.oauth2.serviceimpl;

import com.ssafy.uisadang.backend.members.oauth2.entity.MemberEntity;
import com.ssafy.uisadang.backend.members.oauth2.repository.MemberRepository;
import com.ssafy.uisadang.backend.members.oauth2.service.OAuth2Service;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@Transactional
public class NaverOAuth2ServiceImpl extends DefaultOAuth2UserService implements OAuth2Service {

    private final MemberRepository memberRepository;

    @Autowired
    public NaverOAuth2ServiceImpl(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        String provider = userRequest.getClientRegistration().getRegistrationId();

        // 네이버는 attributes로 "response"라는 Map 내부에 사용자 정보가 들어있음
        Map<String, Object> response = (Map<String, Object>) oAuth2User.getAttributes().get("response");
        String uuid = (String) response.get("id");
        String name = (String) response.get("name");
        String email = (String) response.get("email");

        System.out.println(response);

        // DB에 저장 (구글과 동일한 방식. provider+uuid 조합 사용)
        memberRepository.findById(provider + "_" + uuid)
                .orElseGet(() -> memberRepository.save(
                        MemberEntity.builder()
                                .uuid(provider + "_" + uuid)
                                .name(name)
                                .email(email)
                                .provider(provider)
                                .build()
                ));

        // 필요하다면 업데이트 로직 추가

        return oAuth2User;
    }
}
