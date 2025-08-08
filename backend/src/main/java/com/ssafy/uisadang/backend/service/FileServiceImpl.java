package com.ssafy.uisadang.backend.service;

import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.model.ObjectMetadata;
import com.amazonaws.services.s3.model.PutObjectRequest;
import com.amazonaws.services.s3.model.S3Object;
import com.amazonaws.services.s3.model.S3ObjectInputStream;
import com.ssafy.uisadang.backend.dto.FileUploadResultDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {

    private final AmazonS3 amazonS3Client;

    @Value("${aws.s3.bucket}")
    private String bucket;

    @Override
    public FileUploadResultDto uploadFile(MultipartFile file) throws IOException {
        String originalFileName = file.getOriginalFilename();
        String storedFileName = UUID.randomUUID() + "_" + originalFileName;

        ObjectMetadata metadata = new ObjectMetadata();
        metadata.setContentLength(file.getSize());
        metadata.setContentType(file.getContentType());
        // [개선] 다운로드 시 원본 파일명을 알 수 있도록 메타데이터에 저장
        metadata.addUserMetadata("originalFileName", originalFileName);

        amazonS3Client.putObject(new PutObjectRequest(bucket, storedFileName, file.getInputStream(), metadata));

        return new FileUploadResultDto(originalFileName, storedFileName);
    }

    @Override
    public ResponseEntity<Resource> downloadFile(String storedFileName) throws IOException {
        S3Object s3Object = amazonS3Client.getObject(bucket, storedFileName);
        S3ObjectInputStream inputStream = s3Object.getObjectContent();

        // 메타데이터에서 원본 파일명을 가져오는 것이 가장 확실한 방법입니다.
        String originalFileName = s3Object.getObjectMetadata().getUserMetaDataOf("originalFileName");

        // 메타데이터에 원본 파일명이 없는 경우를 대비한 대체 로직
        if (originalFileName == null) {
            originalFileName = storedFileName.substring(storedFileName.indexOf("_") + 1);
        }

        HttpHeaders headers = new HttpHeaders();
        // 파일의 실제 Content-Type을 헤더에 설정
        headers.setContentType(MediaType.parseMediaType(s3Object.getObjectMetadata().getContentType()));
        // 파일 다운로드를 위한 Content-Disposition 헤더 설정
        headers.setContentDispositionFormData("attachment", URLEncoder.encode(originalFileName, StandardCharsets.UTF_8));

        // 메모리 효율을 위해 byte[] 배열 대신 InputStream을 직접 리소스로 사용
        Resource resource = new InputStreamResource(inputStream);

        return ResponseEntity.ok().headers(headers).body(resource);
    }

    @Override
    public FileUploadResultDto updateFile(String oldStoredFileName, MultipartFile newFile) throws IOException {
        // 1. 기존 파일이 존재하는 경우 삭제
        if (oldStoredFileName != null && !oldStoredFileName.isEmpty()) {
            deleteFile(oldStoredFileName);
        }

        // 2. 새 파일을 업로드하고 그 결과를 반환 (uploadFile 메소드 재사용)
        return uploadFile(newFile);
    }

    @Override
    public void deleteFile(String storedFileName) {
        amazonS3Client.deleteObject(bucket, storedFileName);
    }
}
