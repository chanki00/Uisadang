package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "meeting_juju")
@Getter
@Setter
@NoArgsConstructor
public class MeetingJuju {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @ManyToOne
    @JoinColumn(name = "member_id")
    private Member member;

    @ManyToOne
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @Column
    private String juju_num;

    @Column
    private Long stocks;

    @Column
    private Long voting;

    @Column
    private Boolean voice;

    @Column
    private String name;
}
