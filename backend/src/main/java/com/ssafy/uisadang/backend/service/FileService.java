package com.ssafy.uisadang.backend.service;

import com.ssafy.uisadang.backend.dto.FileUploadResultDto; // DTO 임포트 추가
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface FileService {

    /**
     * 파일을 스토리지(S3)에 업로드하고, 그 결과를 DTO로 반환합니다.
     *
     * @param file 업로드할 파일
     * @return 원본 파일명과 S3에 저장된 고유 파일명이 담긴 DTO
     * @throws IOException 파일 처리 중 오류 발생 시
     */
    FileUploadResultDto uploadFile(MultipartFile file) throws IOException;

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
     * @return 새로 업로드된 파일의 정보가 담긴 DTO
     * @throws IOException 파일 처리 중 오류 발생 시
     */
    FileUploadResultDto updateFile(String oldStoredFileName, MultipartFile newFile) throws IOException;

    /**
     * S3에 저장된 파일을 삭제합니다.
     *
     * @param storedFileName 삭제할 파일의 S3 내 이름
     */
    void deleteFile(String storedFileName);
}
