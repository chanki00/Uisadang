package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Member;

import java.util.List;
import java.util.Optional;

public interface MemberService {
    public Member saveMember(Member member);
    public Optional<Member> findByUuid(String uuid);
    public Optional<Member> findByEmail(String email);
    public List<Member> findAllMembers();
    public void deleteMember(String uuid);
}
