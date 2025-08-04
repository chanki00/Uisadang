package com.ssafy.uisadang.backend.ElectronicProxyTest;

import com.ssafy.uisadang.backend.constants.ApprovalStatus;
import com.ssafy.uisadang.backend.dto.ElectronicProxyDto;
import com.ssafy.uisadang.backend.service.ElectronicProxyService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class ElectronicProxyTest {

    @Autowired
    private ElectronicProxyService electronicProxyService;

    @Test
    @DisplayName("전자위임장 생성(Create) 테스트")
    void createProxyTest() {
        // given: 새로운 위임장 정보
        ElectronicProxyDto newProxyDto = ElectronicProxyDto.builder()
                .meetingId(50L) // 존재하는 총회 ID
                .delegateId(1L)  // 존재하는 위임 대상자 ID
                .jujuNum("JUJU003")
                .ownedStocks(500L)
                .delegatedStocks(500L)
                .status(ApprovalStatus.대기)
                .build();

        // when: 위임장을 생성하면
        ElectronicProxyDto createdProxy = electronicProxyService.createProxy(newProxyDto);

        // then: ID가 발급되고, 초기 상태는 '대기'여야 한다.
        assertNotNull(createdProxy.getId());
        assertThat(createdProxy.getJujuNum()).isEqualTo("JUJU003");
        assertThat(createdProxy.getStatus()).isEqualTo(ApprovalStatus.대기); // enum의 PENDING("대기")
    }

    @Test
    @DisplayName("ID로 전자위임장 조회(Read) 테스트")
    void getProxyByIdTest() {
        // given: 더미 데이터에 ID가 1인 위임장이 존재함
        Long proxyId = 1L;

        // when: ID로 조회하면
        Optional<ElectronicProxyDto> foundProxyOpt = electronicProxyService.getProxyById(proxyId);

        // then: 해당 위임장이 조회되어야 한다.
        assertTrue(foundProxyOpt.isPresent());
        assertThat(foundProxyOpt.get().getJujuNum()).isEqualTo("SH-001");
    }

    @Test
    @DisplayName("총회 ID로 목록 조회 테스트")
    void getProxiesByMeetingIdTest() {
        // given: 더미 데이터에 meeting_id가 1인 위임장은 3개 존재함
        Long meetingId = 1L;

        // when: 총회 ID로 조회하면
        List<ElectronicProxyDto> proxies = electronicProxyService.getProxiesByMeetingId(meetingId);

        // then: 3개의 위임장이 조회되어야 한다.
        assertFalse(proxies.isEmpty());
        assertThat(proxies.size()).isEqualTo(3);
    }

    @Test
    @DisplayName("위임자 ID로 목록 조회 테스트")
    void getProxiesByDelegateIdTest() {
        // given: 더미 데이터에 delegate_id가 1인 위임장은 3개 존재함
        Long delegateId = 1L;

        // when: 위임자 ID로 조회하면
        List<ElectronicProxyDto> proxies = electronicProxyService.getProxiesByDelegateId(delegateId);

        // then: 3개의 위임장이 조회되어야 한다.
        assertFalse(proxies.isEmpty());
        assertThat(proxies.size()).isEqualTo(3);
    }

    @Test
    @DisplayName("전자위임장 상태 '승인'으로 변경(Update) 테스트")
    void updateProxyStatusToApprovedTest() {
        // given: 더미 데이터에 ID가 10이고 '대기' 상태인 위임장(SH-006)이 존재함
        Long proxyIdToUpdate = 10L;
        String newStatus = "승인";

        // when: 상태를 '승인'으로 변경하면
        ElectronicProxyDto updatedProxy = electronicProxyService.updateProxyStatus(proxyIdToUpdate, newStatus, null);

        // then: 상태가 '승인'으로 바뀌고, 승인일시가 기록되어야 한다.
        assertThat(updatedProxy.getId()).isEqualTo(proxyIdToUpdate);
        assertThat(updatedProxy.getStatus()).isEqualTo(ApprovalStatus.승인);
        assertNotNull(updatedProxy.getApprovedAt());
        assertNull(updatedProxy.getRejectionReason());
    }

    @Test
    @DisplayName("전자위임장 상태 '반려'로 변경(Update) 테스트")
    void updateProxyStatusToRejectedTest() {
        // given: 더미 데이터에 ID가 11이고 '대기' 상태인 위임장(SH-007)이 존재함
        Long proxyIdToUpdate = 11L;
        String newStatus = "반려";
        String reason = "서류 미비";

        // when: 상태를 '반려'로 변경하면
        ElectronicProxyDto updatedProxy = electronicProxyService.updateProxyStatus(proxyIdToUpdate, newStatus, reason);

        // then: 상태가 '반려'로 바뀌고, 반려사유가 기록되어야 한다.
        assertThat(updatedProxy.getId()).isEqualTo(proxyIdToUpdate);
        assertThat(updatedProxy.getStatus()).isEqualTo(ApprovalStatus.반려);
        assertNull(updatedProxy.getApprovedAt());
        assertThat(updatedProxy.getRejectionReason()).isEqualTo(reason);
    }

    @Test
    @DisplayName("전자위임장 삭제(Delete) 테스트")
    void deleteProxyTest() {
        // given: 더미 데이터에 ID가 20인 위임장이 존재함
        Long proxyIdToDelete = 20L;

        // when: 해당 위임장을 삭제하면
        electronicProxyService.deleteProxy(proxyIdToDelete);

        // then: 다시 조회했을 때 결과가 없어야 한다.
        Optional<ElectronicProxyDto> result = electronicProxyService.getProxyById(proxyIdToDelete);
        assertTrue(result.isEmpty());
    }
}
