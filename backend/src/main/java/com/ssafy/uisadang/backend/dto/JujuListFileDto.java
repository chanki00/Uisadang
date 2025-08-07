package com.ssafy.uisadang.backend.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JujuListFileDto {
    private Long id;
    private Long meetingId;
    private Long submitterId; // 제출자 ID (수정된 필드)
    private String fileName;
    private String filePath;
}
