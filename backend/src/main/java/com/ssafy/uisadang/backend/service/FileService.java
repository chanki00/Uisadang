package com.ssafy.uisadang.backend.service;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface FileService {

    /**
     * 파일을 스토리지(S3)에 업로드하고, 저장된 파일의 URL을 반환합니다.
     *
     * @param file 업로드할 파일
     * @return S3에 저장된 파일의 전체 URL
     * @throws IOException 파일 처리 중 오류 발생 시
     */
    String uploadFile(MultipartFile file) throws IOException;

    /**
     * S3에 저장된 파일을 다운로드합니다.
     *
     * @param storedFileName S3에 저장된 고유한 파일 이름 (UUID_원본이름.확장자)
     * @return 파일 데이터를 포함한 ResponseEntity 객체
     * @throws IOException 파일을 찾거나 읽는 중 오류 발생 시
     */
    ResponseEntity<Resource> downloadFile(String storedFileName) throws IOException;

    /**
     * S3에 저장된 파일을 수정(기존 파일 삭제 후 새 파일 업로드)합니다.
     *
     * @param oldStoredFileName 삭제할 기존 파일의 S3 내 이름
     * @param newFile 새로 업로드할 파일
     * @return 새로 업로드된 파일의 전체 URL
     * @throws IOException 파일 처리 중 오류 발생 시
     */
    String updateFile(String oldStoredFileName, MultipartFile newFile) throws IOException;

    /**
     * S3에 저장된 파일을 삭제합니다.
     *
     * @param storedFileName 삭제할 파일의 S3 내 이름
     */
    void deleteFile(String storedFileName);
}
