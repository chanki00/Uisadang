package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.Proxy;
import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.repository.ProxyRelationshipRepository;
import com.ssafy.uisadang.backend.repository.ProxyRepository;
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
    private final ProxyRepository ProxyRepository;

    @Override
    public ProxyRelationshipDto findProxyRelationshipById(Long electronicProxyId) {
        Optional<ProxyRelationship> byId = proxyRelationshipRepository.findById(electronicProxyId);
        if (!byId.isPresent()) {
            return null;
        }

        return new ProxyRelationshipDto(byId.get());
    }

    @Override
    public ProxyRelationshipDto saveProxyRelationship(Long ProxyId) {
        Optional<Proxy> byId = ProxyRepository.findById(ProxyId);
        ProxyRelationship proxyRelationship = new ProxyRelationship();
        proxyRelationship.setProxy(byId.get());
        proxyRelationship.setDelegatedStocks(byId.get().getDelegatedStocks());
        proxyRelationship.setJujuNum(byId.get().getJujuNum());

        ProxyRelationship saved = proxyRelationshipRepository.save(proxyRelationship);

        return new  ProxyRelationshipDto(saved);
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
    public void deleteProxyRelationship(Long electronicProxyId) {
        proxyRelationshipRepository.deleteById(electronicProxyId);
    }
}
