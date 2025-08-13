package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "vote_result")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VoteResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long agendaId;

    @Column
    private Long approval;

    @Column
    private Long opposite;

    @Column
    private Long abstain;

    @Column
    private Long quorum;

    @Column
    private Long attendStocks;

    @Column
    private Long voteStocks;
}
