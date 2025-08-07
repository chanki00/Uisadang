package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProxyRelationshipDto {
    private Long ProxyId;
    private Long delegatedStocks;
    private String jujuNum;

    public ProxyRelationshipDto(ProxyRelationship proxyRelationship) {
        this.ProxyId = proxyRelationship.getProxy().getId();
        this.delegatedStocks = proxyRelationship.getDelegatedStocks();
        this.jujuNum = proxyRelationship.getJujuNum();
    }
}
