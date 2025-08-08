package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.id.AgendaJujuId;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "agenda_juju")
@Getter
@Setter
@NoArgsConstructor
public class AgendaJuju {

    @EmbeddedId
    private AgendaJujuId id;

    @MapsId("memberId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id")
    private Member member;

    @MapsId("meetingId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @MapsId("agendaId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agenda_id")
    private Agenda agenda;

    @Column
    private String jujuNum;

    @Column
    private Long stocks;

    @Column
    private Long voting;

    @Column
    private Boolean splitVoteYn;

    @Column
    private Boolean votedYn;
}
