package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Proxy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProxyRepository extends JpaRepository<Proxy, Long> {

    // 특정 총회에 속한 모든 위임장 목록을 조회
    List<Proxy> findByMeetingId(Long meetingId);

    // 특정 회원에게 위임된 모든 위임장 목록을 조회
    List<Proxy> findByMemberId(Long memberId);
}
