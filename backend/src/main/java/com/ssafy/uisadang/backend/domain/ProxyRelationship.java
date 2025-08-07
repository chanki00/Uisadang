package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "proxy_relationships")
public class ProxyRelationship {

    @Id
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "proxy_id", nullable = false)
    private Proxy proxy;

    @Column
    private Long delegatedStocks;

    @Column
    private String jujuNum;

}
