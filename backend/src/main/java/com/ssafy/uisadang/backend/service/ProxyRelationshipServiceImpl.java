package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Proxy;
import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.repository.ProxyRelationshipRepository;
import com.ssafy.uisadang.backend.repository.ProxyRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProxyRelationshipServiceImpl implements ProxyRelationshipService {

    private final ProxyRelationshipRepository proxyRelationshipRepository;
    private final ProxyRepository proxyRepository;

    @Override
    public ProxyRelationshipDto findProxyRelationshipById(Long ProxyId) {
        Optional<ProxyRelationship> byId = proxyRelationshipRepository.findById(ProxyId);
        if (!byId.isPresent()) {
            return null;
        }

        return new ProxyRelationshipDto(byId.get());
    }


    @Override
    @Transactional // 데이터 생성/수정이므로 트랜잭션 처리를 추가하는 것이 좋습니다.
    public ProxyRelationshipDto saveProxyRelationship(Long proxyId) {
        // 1. findById의 결과를 orElseThrow로 안전하게 처리합니다.
        //    ID에 해당하는 Proxy가 없으면 EntityNotFoundException 발생
        Proxy foundProxy = proxyRepository.findById(proxyId)
                .orElseThrow(() -> new EntityNotFoundException("ID " + proxyId + "에 해당하는 위임장을 찾을 수 없습니다."));

        // 2. 찾아온 Proxy 객체를 사용하여 ProxyRelationship을 생성합니다.
        //    (Builder 패턴을 사용하면 코드가 더 명확해집니다.)
        ProxyRelationship newRelationship = ProxyRelationship.builder()
                .proxy(foundProxy)
                .jujuNum(foundProxy.getJujuNum())
                .delegatedStocks(foundProxy.getDelegatedStocks())
                .build();

        // 3. 생성된 관계를 저장합니다.
        ProxyRelationship savedRelationship = proxyRelationshipRepository.save(newRelationship);

        // 4. DTO로 변환하여 반환합니다.
        return new ProxyRelationshipDto(savedRelationship);
    }

    @Transactional(readOnly = true)
    @Override
    public List<ProxyRelationshipDto> findAllByMeetingId(Long meetingId) {
        List<ProxyRelationship> allByMeetingId = proxyRelationshipRepository.findAllByMeetingId(meetingId);

        List<ProxyRelationshipDto> ret = new ArrayList<>();
        for (ProxyRelationship proxyRelationship : allByMeetingId) {
            ret.add(new ProxyRelationshipDto(proxyRelationship));
        }

        return ret;
    }

    @Override
    public void deleteProxyRelationship(Long ProxyId) {
        proxyRelationshipRepository.deleteById(ProxyId);
    }
}
