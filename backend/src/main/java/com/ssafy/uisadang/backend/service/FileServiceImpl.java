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
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URLDecoder;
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
       // [참고] 사용자님의 로직에 따라 저장 파일명에 원본 파일명을 포함합니다.
       String storedFileName = "uploads/" + String.valueOf(UUID.randomUUID()) + "_" + originalFileName;

       ObjectMetadata metadata = new ObjectMetadata();
       metadata.setContentLength(file.getSize());
       metadata.setContentType(file.getContentType());

       // [수정] 한글 파일명 깨짐 방지를 위해 원본 파일명을 URL 인코딩하여 메타데이터에 저장합니다.
       String encodedFileName = URLEncoder.encode(originalFileName, StandardCharsets.UTF_8);
       metadata.addUserMetadata("originalFileName", encodedFileName);

       amazonS3Client.putObject(new PutObjectRequest(bucket, storedFileName, file.getInputStream(), metadata));

       return new FileUploadResultDto(originalFileName, storedFileName);
   }

 @Override
    public ResponseEntity<Resource> downloadFile(String storedFileName) throws IOException {
        S3Object s3Object = amazonS3Client.getObject(bucket, storedFileName);
        S3ObjectInputStream inputStream = s3Object.getObjectContent();

        String encodedFileName = s3Object.getObjectMetadata().getUserMetaDataOf("originalFileName");
        String finalFileName;

        if (StringUtils.hasText(encodedFileName)) {
            // 1. 메타데이터가 있으면 디코딩하여 원본 파일명으로 사용
            finalFileName = URLDecoder.decode(encodedFileName, StandardCharsets.UTF_8.toString());
        } else {
            // 2. << 핵심 수정 >> 메타데이터가 없으면, 경로에서 파일명만 추출
            int lastSlashIndex = storedFileName.lastIndexOf('/');
            if (lastSlashIndex >= 0 && lastSlashIndex < storedFileName.length() - 1) {
                // 예: "recordings/11.mp4" -> "11.mp4"
                finalFileName = storedFileName.substring(lastSlashIndex + 1);
            } else {
                // 슬래시가 없는 경우, 전체를 파일명으로 사용
                finalFileName = storedFileName;
            }
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(s3Object.getObjectMetadata().getContentType()));
        
        ContentDisposition contentDisposition = ContentDisposition.builder("attachment")
                .filename(finalFileName, StandardCharsets.UTF_8)
                .build();
        headers.setContentDisposition(contentDisposition);

        Resource resource = new InputStreamResource(inputStream);
        
        return ResponseEntity.ok().headers(headers).body(resource);
    }

   @Override
   public void deleteFile(String storedFileName) {
       amazonS3Client.deleteObject(bucket, storedFileName);
   }
}
