//package com.ssafy.uisadang.backend.member;
//import com.ssafy.uisadang.backend.member.oauth2.entity.MemberEntity;
//import com.ssafy.uisadang.backend.member.oauth2.repository.MemberRepository;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.Optional;
//
//import static org.junit.jupiter.api.Assertions.*;
//
//@SpringBootTest
//@Transactional  // 테스트 후 DB 롤백을 원하지 않을 경우 제거 가능
//public class MemberRepositoryTests {
//
//    @Autowired
//    private MemberRepository memberRepository;
//
//    @Test
//    @DisplayName("회원 저장 테스트")
//    void saveMemberTest() {
//        MemberEntity member = MemberEntity.builder()
//                .uuid("google_123456789")
//                .name("테스트 유저")
//                .email("testuser@example.com")
//                .provider("google")
//                // createdAt은 DB 기본값으로 자동 설정
//                .build();
//
//        MemberEntity saved = memberRepository.save(member);
//
//        assertNotNull(saved);
//        assertEquals("google_123456789", saved.getUuid());
//        assertEquals("테스트 유저", saved.getName());
//        assertEquals("testuser@example.com", saved.getEmail());
//        assertEquals("google", saved.getProvider());
//        assertNull(saved.getCreatedAt());  // insertable = false 로 인해 엔티티에는 null 될 수 있음
//    }
//
//    @Test
//    @DisplayName("회원 조회 테스트")
//    void findMemberByIdTest() {
//        // 먼저 DB에 데이터 Insert (테스트 격리 위해 @Transactional 활용)
//        MemberEntity member = MemberEntity.builder()
//                .uuid("naver_987654321")
//                .name("네이버 유저")
//                .email("naveruser@example.com")
//                .provider("naver")
//                .build();
//        memberRepository.save(member);
//
//        Optional<MemberEntity> foundOpt = memberRepository.findById("naver_987654321");
//
//        assertTrue(foundOpt.isPresent());
//        MemberEntity found = foundOpt.get();
//        assertEquals("네이버 유저", found.getName());
//        assertEquals("naveruser@example.com", found.getEmail());
//        assertEquals("naver", found.getProvider());
//    }
//
//    @Test
//    @DisplayName("회원 삭제 테스트")
//    void deleteMemberTest() {
//        // 데이터 저장
//        MemberEntity member = MemberEntity.builder()
//                .uuid("kakao_55555555")
//                .name("카카오 유저")
//                .email("kakaouser@example.com")
//                .provider("kakao")
//                .build();
//
//        memberRepository.save(member);
//
//        // 삭제 수행
//        memberRepository.deleteById("kakao_55555555");
//
//        // 삭제 후 조회 시 Optional.empty() 반환
//        Optional<MemberEntity> afterDelete = memberRepository.findById("kakao_55555555");
//        assertFalse(afterDelete.isPresent());
//    }
//}
