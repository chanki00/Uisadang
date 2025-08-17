package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "vote", uniqueConstraints = @UniqueConstraint(name = "uq_vote_member_meeting_agenda",
        columnNames = {"member_id", "agenda_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Vote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column
    private Long meetingId;

    @Column
    private Long agendaId;

    @Column
    private Long memberId;

    @Column(nullable = false)
    private Long approval;

    @Column(nullable = false)
    private Long opposite;

    @Column(nullable = false)
    private Long abstain;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
