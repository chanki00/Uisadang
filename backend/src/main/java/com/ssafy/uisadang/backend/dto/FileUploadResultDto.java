package com.ssafy.uisadang.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor // 모든 필드를 인자로 받는 생성자를 만듭니다.
public class FileUploadResultDto {
    private String fileName;   // 사용자의 원래 파일명
    private String filePath;   // S3에 저장된 고유한 파일 이름 (객체 키)
}
