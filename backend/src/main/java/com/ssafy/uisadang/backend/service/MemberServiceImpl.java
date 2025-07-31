package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.dto.MemberDto;
import com.ssafy.uisadang.backend.dto.MemberUpdateRequest;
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

    @Override
    public MemberDto saveMember(MemberDto memberDto) {
        Member member = new Member();
        member.setUuid(memberDto.getUuid());
        member.setEmail(memberDto.getEmail());
        member.setName(memberDto.getName());

        MemberDto ret = new MemberDto(mRepo.save(member));

        return ret;
    }

    @Override
    public Optional<MemberDto> findById(Long id) {
        MemberDto ret = new MemberDto(mRepo.findById(id).get());

        return Optional.of(ret);
    }

    @Override
    public Optional<MemberDto> findByEmail(String email) {

        MemberDto ret = new MemberDto(mRepo.findByEmail(email).get());

        return Optional.of(ret);
    }

    @Override
    public List<MemberDto> findAllMembers() {

        List<MemberDto> ret = new ArrayList<>();
        for (Member member : mRepo.findAll()) {
            ret.add(new MemberDto(member));
        }

        return ret;
    }

    @Override
    @Transactional
    public MemberDto updateMember(Long id, MemberUpdateRequest request) {
        Member member = mRepo.findById(id).orElseThrow(() -> new EntityNotFoundException("멤버 없음"));
        if (request.getName() != null) {
            member.setName(request.getName());
        }

        if (request.getEmail() != null) {
            member.setEmail(request.getEmail());
        }

        return new MemberDto(member);
    }

    @Override
    public void deleteMember(Long id) {
        mRepo.deleteById(id);
    }
}
