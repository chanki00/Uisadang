package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "split_vote_relationships")
public class SplitVoteRelationship {

    @Id
    private Long splitVoteId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "split_vote_id", nullable = false)
    private SplitVote splitVote;

    @Column
    private String jujuNum;
}
