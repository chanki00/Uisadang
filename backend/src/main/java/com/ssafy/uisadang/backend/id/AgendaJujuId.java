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
public class AgendaJujuId implements Serializable {
    private Long memberId;
    private Long meetingId;
    private Long agendaId;
}
