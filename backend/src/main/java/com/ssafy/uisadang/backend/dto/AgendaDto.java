package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.uisadang.backend.constants.AgendaType;  // enum 위치 참고
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgendaDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;                    // agenda.id (primary key)
    private Long meetingId;             // agenda.meeting_id (외래키 대상 meetings.meeting_id)
    private String title;               // agenda.title
    private String description;         // agenda.description
    private AgendaType type;            // agenda.type (ENUM: 보통결의, 특별결의)
    private Long totalStocks;          // agenda.issued_stocks
}
