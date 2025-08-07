package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "proxy_relationships")
public class ProxyRelationship {

    @Id
    private Long electronicProxyId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "proxy_id", nullable = false)
    private Proxy Proxy;

    @Column
    private Long delegatedStocks;

    @Column
    private String jujuNum;

}
