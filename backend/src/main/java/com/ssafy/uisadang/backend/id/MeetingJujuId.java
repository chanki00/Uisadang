package com.ssafy.uisadang.backend.id;

import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@EqualsAndHashCode
@NoArgsConstructor
@AllArgsConstructor
public class MeetingJujuId implements Serializable {
    private Long memberId;
    private Long meetingId;
}