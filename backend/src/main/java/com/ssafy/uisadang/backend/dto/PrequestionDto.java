package com.ssafy.uisadang.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrequestionDto {

    private Long id;
    private Long meetingId;     // Meeting 엔티티 객체 대신 ID를 사용
    private Long submitterId;
    private String jujuNum;
    private String questionTitle;
    private String questionContent;
    private String fileName;
    private String filePath;

}
