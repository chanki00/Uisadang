package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrequestionDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;

    private Long meetingId;

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long submitterId;

    private String jujuNum;
    private String questionTitle;
    private String questionContent;
    private String fileName;
    private String filePath;

}
