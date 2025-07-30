package com.ssafy.uisadang.backend.members.oauth2.controller;

import com.ssafy.uisadang.backend.members.oauth2.dto.MemberDTO;
import com.ssafy.uisadang.backend.members.oauth2.repository.MemberRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class MemberController {
    private final MemberRepository memberRepository;

    public MemberController(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @GetMapping("/api/oauth2/{provider}")
    public MemberDTO getMemberInfo(
            @PathVariable String provider,
            @AuthenticationPrincipal OAuth2User oAuth2User
    ) {



        if (oAuth2User == null) {
            return null; // 또는 적절한 예외 처리
        }
        // OAuth2User에서 sub(id) 속성 추출 (google: sub, naver/kakao: id)
        Object oauthId = oAuth2User.getAttribute("sub"); // google

        if (oauthId == null) {
            oauthId = oAuth2User.getAttribute("id"); // naver, kakao 등에서 id로 사용될 수 있음
        }

        if (oauthId == null) {
            Object responseAttr = oAuth2User.getAttribute("response"); // naver
            if (responseAttr instanceof Map<?,?>) {
                oauthId = ((Map<String, Object>) responseAttr).get("id");
            }
        }


        if (oauthId == null) {
            // 이상한 요청이면 null 전송
            // 아마 exception handler 사용해야할듯?
            return null;
        }

        // uuid 생성

        String uuid = provider + "_" + oauthId;

        System.out.println("uuid: " + uuid);

        // DB에서 MemberEntity 조회
        return memberRepository.findById(uuid)
                .map(member -> new MemberDTO(
                        uuid,
                        member.getName(),
                        member.getEmail(),
                        member.getProvider(),
                        member.getCreatedAt()
                ))
                .orElse(null);
        }
}
