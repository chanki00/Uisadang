package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JujuListFileDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;
    private Long meetingId;
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long submitterId; // 제출자 ID (수정된 필드)
    private String fileName;
    private String filePath;
}
