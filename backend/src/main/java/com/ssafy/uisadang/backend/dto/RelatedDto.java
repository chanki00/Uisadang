package com.ssafy.uisadang.backend.dto;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RelatedDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;

    private Long agendaId;      // Agenda 엔티티 객체 대신 ID를 사용
    private Long meetingId;     // Meeting 엔티티 객체 대신 ID를 사용

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long submitterId;   // 제출자 ID (추가된 필드)

    private String jujuNum;
    private String reason;
    private String fileName;
    private String filePath;    // 파일 경로 (추가된 필드)
}
