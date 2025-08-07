package com.ssafy.uisadang.backend.service.proxyrelationship;

import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.repository.ProxyRelationshipRepository;
import com.ssafy.uisadang.backend.service.ProxyRelationshipService;
import com.ssafy.uisadang.backend.service.ProxyService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertNull;

@SpringBootTest
@Transactional
public class ProxyRelationshipTest {

    @Autowired
    private ProxyRelationshipService proxyRelationshipService;

    @Autowired
    private ProxyRelationshipRepository ProxyRelationshipRepository;

    @Test
    @DisplayName("위임 관계 생성 테스트")
    void createProxyRelationship() {
        // given : 위임장 ID가 주어지고
        ProxyRelationshipDto proxy = new ProxyRelationshipDto();
        proxy.setElectronicProxyId(2L); // 실제 존재하는 ID
        proxy.setJujuNum("SH-002");
        proxy.setDelegatedStocks(12000L);

        // when : 위임 관계를 생성했을 때
        ProxyRelationshipDto saved = proxyRelationshipService.saveProxyRelationship(2L);

        // then : 위임장에 저장된 값과 동일한 내용을 가진 위임 관계가 생성된다.
        assertThat(saved.getJujuNum()).isEqualTo("SH-002");
        assertThat(saved.getDelegatedStocks()).isEqualTo(12000L);
    }

    @Test
    @DisplayName("meetingId로 위임 관계 조회 테스트")
    void getProxyRelationship() {
        // given : meetingId 1이 주어지고
        Long meetingId = 1L;

        // when : 해당 meetingId로 위임 관계를 조회할 때
        List<ProxyRelationshipDto> allByMeetingId = proxyRelationshipService.findAllByMeetingId(meetingId);

        // then : 해당 미팅과 관련된 위임 관계들이 조회된다.
        assertThat(allByMeetingId.size()).isEqualTo(1);
        assertThat(allByMeetingId.get(0).getJujuNum()).isEqualTo("SH-001");
        assertThat(allByMeetingId.get(0).getDelegatedStocks()).isEqualTo(4500L);
    }

    @Test
    @DisplayName("위임 관계 삭제 테스트")
    void deleteProxyRelationship() {
        // given : 위임장 id가 주어지고
        Long electronicProxyId = 1L;

        // when : 해당 id의 위임 관계를 삭제할 때
        proxyRelationshipService.deleteProxyRelationship(electronicProxyId);

        // then : 해당 id를 가진 위임 관계가 삭제된다.
        assertNull(proxyRelationshipService.findProxyRelationshipById(electronicProxyId));
    }

}
