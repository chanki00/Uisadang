package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.id.MeetingJujuId;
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
    @EmbeddedId
    private MeetingJujuId id;

    @MapsId("memberId")  // id.memberId ↔ member.id 매핑
    @ManyToOne
    @JoinColumn(name = "member_id")
    private Member member;

    @MapsId("meetingId") // id.meetingId ↔ meeting.id 매핑
    @ManyToOne
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @Column
    private String jujuNum;

    @Column
    private Long stocks;

    @Column
    private Long voting;

    @Column
    private Boolean voice;

    @Column
    private String name;
}
