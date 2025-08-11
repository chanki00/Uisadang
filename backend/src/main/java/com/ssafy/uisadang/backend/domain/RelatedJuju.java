package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Table(name = "related_juju")
@Entity
@Getter
@Setter
@NoArgsConstructor
public class RelatedJuju {

    @Id
    private Long relatedId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "related_id")
    private Related related;

    @Column
    private String jujuNum;
}
