package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Member;
import com.ssafy.uisadang.backend.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {

    private final MemberRepository mRepo;

    @Override
    public Member saveMember(Member member) {
        return mRepo.save(member);
    }

    @Override
    public Optional<Member> findByUuid(String uuid) {
        return mRepo.findById(uuid);
    }

    @Override
    public Optional<Member> findByEmail(String email) {
        return mRepo.findByEmail(email);
    }

    @Override
    public List<Member> findAllMembers() {
        return mRepo.findAll();
    }

    @Override
    public void deleteMember(String uuid) {
        mRepo.deleteById(uuid);
    }
}
