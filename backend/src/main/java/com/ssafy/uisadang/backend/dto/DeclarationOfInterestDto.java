package com.ssafy.uisadang.backend.dto;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeclarationOfInterestDto {

    private Long id;
    private Long agendaId;      // Agenda 엔티티 객체 대신 ID를 사용
    private Long meetingId;     // Meeting 엔티티 객체 대신 ID를 사용
    private String jujuNum;
    private String reason;
    private String fileName;
}
