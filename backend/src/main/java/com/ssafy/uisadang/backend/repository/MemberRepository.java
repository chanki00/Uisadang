package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MemberDto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    Optional<Member> findByEmail(String email);
    Optional<Member> findByUuid(String uuid);
}
