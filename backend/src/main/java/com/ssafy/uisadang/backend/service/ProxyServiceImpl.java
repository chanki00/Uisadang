package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.domain.ElectronicProxy;
import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import com.ssafy.uisadang.backend.dto.ProxyRelationshipDto;
import com.ssafy.uisadang.backend.repository.ElectronicProxyRepository;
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
public class ProxyServiceImpl implements ProxyService {

    private final ProxyRepository proxyRepository;
    private final ElectronicProxyRepository electronicProxyRepository;

    @Override
    public ProxyRelationshipDto findProxyRelationshipById(Long electronicProxyId) {
        Optional<ProxyRelationship> byId = proxyRepository.findById(electronicProxyId);
        if (!byId.isPresent()) {
            return null;
        }

        return new ProxyRelationshipDto(byId.get());
    }

    @Override
    public ProxyRelationshipDto saveProxyRelationship(Long electronicProxyId) {
        Optional<ElectronicProxy> byId = electronicProxyRepository.findById(electronicProxyId);
        ProxyRelationship proxyRelationship = new ProxyRelationship();
        proxyRelationship.setElectronicProxy(byId.get());
        proxyRelationship.setDelegatedStocks(byId.get().getDelegatedStocks());
        proxyRelationship.setJujuNum(byId.get().getJujuNum());

        ProxyRelationship saved = proxyRepository.save(proxyRelationship);

        return new  ProxyRelationshipDto(saved);
    }

    @Transactional(readOnly = true)
    @Override
    public List<ProxyRelationshipDto> findAllByMeetingId(Long meetingId) {
        List<ProxyRelationship> allByMeetingId = proxyRepository.findAllByMeetingId(meetingId);

        List<ProxyRelationshipDto> ret = new ArrayList<>();
        for (ProxyRelationship proxyRelationship : allByMeetingId) {
            ret.add(new ProxyRelationshipDto(proxyRelationship));
        }

        return ret;
    }

    @Override
    public void deleteProxyRelationship(Long electronicProxyId) {
        proxyRepository.deleteById(electronicProxyId);
    }
}
