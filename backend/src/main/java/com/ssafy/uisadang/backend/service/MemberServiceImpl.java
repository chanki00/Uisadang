package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.MeetingJuju;
import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MeetingResponse;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberResponse;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;
import com.ssafy.uisadang.backend.repository.MeetingJujuRepository;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {

    private final MemberRepository mRepo;
    private final MeetingJujuRepository jujuRepo;

    @Override
    public MemberResponse saveMember(MemberDto memberDto) {
        Member member = new Member();
        member.setUuid(memberDto.getUuid());
        member.setEmail(memberDto.getEmail());
        member.setName(memberDto.getName());

        MemberResponse ret = new MemberResponse(mRepo.save(member));

        return ret;
    }

    @Override
    public Optional<MemberResponse> findById(Long id) {
        MemberResponse ret = new MemberResponse(mRepo.findById(id).get());

        return Optional.of(ret);
    }

    @Override
    public Optional<MemberResponse> findByEmail(String email) {

        MemberResponse ret = new MemberResponse(mRepo.findByEmail(email).get());

        return Optional.of(ret);
    }

    @Override
    public List<MemberResponse> findAllMembers() {

        List<MemberResponse> ret = new ArrayList<>();
        for (Member member : mRepo.findAll()) {
            ret.add(new MemberResponse(member));
        }

        return ret;
    }

    @Override
    public List<MeetingResponse> findMeetingByMemberId(Long memberId) {

        List<MeetingJuju> jujuList = jujuRepo.findAllByMember_Id(memberId);
        List<MeetingResponse> ret = new ArrayList<>();
        for (MeetingJuju juju : jujuList) {
            ret.add(new MeetingResponse(juju.getMeeting()));
        }

        return ret;
    }

    @Override
    @Transactional
    public MemberResponse updateMember(Long id, MemberUpdateRequest request) {
        Member member = mRepo.findById(id).orElseThrow(() -> new EntityNotFoundException("멤버 없음"));
        if (request.getName() != null) {
            member.setName(request.getName());
        }

        if (request.getRole() != null) {
            member.setRole(request.getRole());
        }

        return new MemberResponse(member);
    }

    @Override
    public void deleteMember(Long id) {
        mRepo.deleteById(id);
    }
}
