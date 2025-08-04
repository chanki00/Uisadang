package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.ElectronicProxy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ElectronicProxyRepository extends JpaRepository<ElectronicProxy, Long> {
    List<ElectronicProxy> findByMeetingId(Long meetingId);
    List<ElectronicProxy> findByDelegateId(Long delegateId);
    Optional<ElectronicProxy> findByMeetingIdAndJujuNum(Long meetingId, String jujuNum);
}
