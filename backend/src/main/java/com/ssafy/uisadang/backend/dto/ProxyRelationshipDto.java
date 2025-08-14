package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.ProxyRelationship;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
public class ProxyRelationshipDto {
    private Long proxyId;
    private Long delegatedStocks;
    private String jujuNum;

    public ProxyRelationshipDto(ProxyRelationship proxyRelationship) {
        this.proxyId = proxyRelationship.getProxy().getId();
        this.delegatedStocks = proxyRelationship.getDelegatedStocks();
        this.jujuNum = proxyRelationship.getJujuNum();
    }
}
