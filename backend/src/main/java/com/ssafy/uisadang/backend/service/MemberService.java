package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.MeetingResponse;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberResponse;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;

import java.util.List;
import java.util.Optional;

public interface MemberService {
    MemberResponse saveMember(MemberDto member);
    Optional<MemberResponse> findById(Long id);
    Optional<MemberResponse> findByEmail(String email);
    List<MemberResponse> findAllMembers();
    List<MeetingResponse> findMeetingByMemberId(Long memberId);
    MemberResponse updateMember(Long id, MemberUpdateRequest request);
    void deleteMember(Long id);
}
