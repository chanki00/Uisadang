package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberResponse;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;

import java.util.List;
import java.util.Optional;

public interface MemberService {
    public MemberResponse saveMember(MemberDto member);
    public Optional<MemberResponse> findById(Long id);
    public Optional<MemberResponse> findByEmail(String email);
    public List<MemberResponse> findAllMembers();
    public MemberResponse updateMember(Long id, MemberUpdateRequest request);
    public void deleteMember(Long id);
}
