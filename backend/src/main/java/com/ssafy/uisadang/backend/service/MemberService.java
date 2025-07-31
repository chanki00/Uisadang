package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;

import java.util.List;
import java.util.Optional;

public interface MemberService {
    public MemberDto saveMember(MemberDto member);
    public Optional<MemberDto> findById(Long id);
    public Optional<MemberDto> findByEmail(String email);
    public List<MemberDto> findAllMembers();
    public MemberDto updateMember(Long id, MemberUpdateRequest request);
    public void deleteMember(Long id);
}
