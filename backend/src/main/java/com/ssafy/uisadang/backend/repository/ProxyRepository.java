package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.domain.Proxy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProxyRepository extends JpaRepository<Proxy, Long> {

    // 특정 총회에 속한 모든 위임장 목록을 조회
    List<Proxy> findByMeetingId(Long meetingId);

    // 특정 회원에게 위임된 모든 위임장 목록을 조회
    List<Proxy> findByMemberId(Long memberId);

    boolean existsByMeetingIdAndMemberIdAndStatus(Long meetingId, Long memberId, ProxyStatus status);

    @Query("select p.jujuNum " +
            "from Proxy p " +
            "where p.meeting.id = :meetingId " +
            "  and p.member.id = :memberId " +
            "  and p.status = :status")
    List<String> findJujuNumsByMeetingIdAndMemberIdAndStatus(
            @Param("meetingId") Long meetingId,
            @Param("memberId") Long memberId,
            @Param("status") ProxyStatus status
    );
}
