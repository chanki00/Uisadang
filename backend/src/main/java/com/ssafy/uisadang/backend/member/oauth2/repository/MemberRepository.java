package com.ssafy.uisadang.backend.member.oauth2.repository;

import com.ssafy.uisadang.backend.member.oauth2.entity.MemberEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<MemberEntity, String> {
    Optional<MemberEntity> findByEmail(String email);
}
