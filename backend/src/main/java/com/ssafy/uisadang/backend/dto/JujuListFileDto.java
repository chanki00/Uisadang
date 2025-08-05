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
    private String registrantId;
    private String fileName;
    private String filePath;
}