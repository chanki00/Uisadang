package com.ssafy.uisadang.backend.service;

import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.model.CannedAccessControlList;
import com.amazonaws.services.s3.model.ObjectMetadata;
import com.amazonaws.services.s3.model.PutObjectRequest;
import com.amazonaws.services.s3.model.S3Object;
import com.amazonaws.services.s3.model.S3ObjectInputStream;
import com.amazonaws.util.IOUtils;
import com.ssafy.uisadang.backend.dto.FileUploadResultDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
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

        amazonS3Client.putObject(new PutObjectRequest(bucket, storedFileName, file.getInputStream(), metadata));

        // 요청하신 DTO 정의에 맞게 (원본 파일명, S3 저장 파일명) 순서로 객체를 생성하여 반환합니다.
        return new FileUploadResultDto(originalFileName, storedFileName);
    }
    @Override
    public ResponseEntity<Resource> downloadFile(String storedFileName) throws IOException {
        // 1. S3에서 파일 객체(S3Object)를 가져옵니다.
        S3Object s3Object = amazonS3Client.getObject(bucket, storedFileName);

        // 2. S3Object에서 파일 내용을 읽어옵니다.
        S3ObjectInputStream inputStream = s3Object.getObjectContent();
        byte[] bytes = IOUtils.toByteArray(inputStream);

        // 3. HTTP 응답 헤더를 설정합니다.
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(s3Object.getObjectMetadata().getContentType()));
        headers.setContentLength(bytes.length);

        // 4. 파일 이름을 UTF-8로 인코딩하여 Content-Disposition 헤더에 설정합니다.
        // storedFileName에서 UUID 부분을 제거하여 원본 파일 이름을 추출합니다.
        String originalFileName = storedFileName.substring(storedFileName.indexOf("_") + 1);
        String encodedFileName = URLEncoder.encode(originalFileName, StandardCharsets.UTF_8);
        headers.setContentDispositionFormData("attachment", encodedFileName);

        // 5. ByteArrayResource를 사용하여 파일 내용을 담고, ResponseEntity로 반환합니다.
        Resource resource = new ByteArrayResource(bytes);
        return ResponseEntity.ok().headers(headers).body(resource);
    }

    @Override
    public String updateFile(String oldStoredFileName, MultipartFile newFile) throws IOException {
        // 1. 기존 파일을 삭제합니다.
        // oldStoredFileName이 null이거나 비어있지 않은 경우에만 삭제 시도
        if (oldStoredFileName != null && !oldStoredFileName.isEmpty()) {
            deleteFile(oldStoredFileName);
        }

        // 2. 새 파일을 업로드하고 새로운 URL을 반환합니다.
        return uploadFile(newFile);
    }

    @Override
    public void deleteFile(String storedFileName) {
        // 참고: DB에 파일의 전체 URL이 저장되어 있다면, URL에서 storedFileName(객체 키)을 추출해야 합니다.
        // 예: String key = fileUrl.substring(fileUrl.lastIndexOf("/") + 1);
        amazonS3Client.deleteObject(bucket, storedFileName);
    }
}
