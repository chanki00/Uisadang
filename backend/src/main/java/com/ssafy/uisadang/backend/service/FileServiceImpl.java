// package com.ssafy.uisadang.backend.service;

// import com.amazonaws.services.s3.AmazonS3;
// import com.amazonaws.services.s3.model.ObjectMetadata;
// import com.amazonaws.services.s3.model.PutObjectRequest;
// import com.amazonaws.services.s3.model.S3Object;
// import com.amazonaws.services.s3.model.S3ObjectInputStream;
// import com.ssafy.uisadang.backend.dto.FileUploadResultDto;
// import lombok.RequiredArgsConstructor;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.core.io.InputStreamResource;
// import org.springframework.core.io.Resource;
// import org.springframework.http.ContentDisposition;
// import org.springframework.http.HttpHeaders;
// import org.springframework.http.MediaType;
// import org.springframework.http.ResponseEntity;
// import org.springframework.stereotype.Service;
// import org.springframework.web.multipart.MultipartFile;

// import java.io.IOException;
// import java.net.URLDecoder;
// import java.net.URLEncoder;
// import java.nio.charset.StandardCharsets;
// import java.util.UUID;

// @Service
// @RequiredArgsConstructor
// public class FileServiceImpl implements FileService {

//     private final AmazonS3 amazonS3Client;

//     @Value("${aws.s3.bucket}")
//     private String bucket;

//     @Override
//     public FileUploadResultDto uploadFile(MultipartFile file) throws IOException {
//         String originalFileName = file.getOriginalFilename();
//         // [참고] 사용자님의 로직에 따라 저장 파일명에 원본 파일명을 포함합니다.
//         String storedFileName = String.valueOf(UUID.randomUUID()) + "_" + originalFileName;

//         ObjectMetadata metadata = new ObjectMetadata();
//         metadata.setContentLength(file.getSize());
//         metadata.setContentType(file.getContentType());

//         // [수정] 한글 파일명 깨짐 방지를 위해 원본 파일명을 URL 인코딩하여 메타데이터에 저장합니다.
//         String encodedFileName = URLEncoder.encode(originalFileName, StandardCharsets.UTF_8);
//         metadata.addUserMetadata("originalFileName", encodedFileName);

//         amazonS3Client.putObject(new PutObjectRequest(bucket, storedFileName, file.getInputStream(), metadata));

//         return new FileUploadResultDto(originalFileName, storedFileName);
//     }

//     @Override
//     public ResponseEntity<Resource> downloadFile(String storedFileName) throws IOException {
//         S3Object s3Object = amazonS3Client.getObject(bucket, storedFileName);
//         S3ObjectInputStream inputStream = s3Object.getObjectContent();

//         // 1. 메타데이터에서 '인코딩된' 파일명을 가져옵니다.
//         String encodedFileName = s3Object.getObjectMetadata().getUserMetaDataOf("originalFileName");

//         String originalFileName;
//         // 2. [수정] 인코딩된 파일명이 있으면 '디코딩'하여 원래의 한글 파일명으로 복원합니다.
//         if (encodedFileName != null) {
//             originalFileName = URLDecoder.decode(encodedFileName, StandardCharsets.UTF_8);
//         } else {
//             // 메타데이터가 없는 예전 파일을 위한 대체 로직
//             originalFileName = storedFileName.substring(storedFileName.indexOf("_") + 1);
//         }

//         HttpHeaders headers = new HttpHeaders();
//         headers.setContentType(MediaType.parseMediaType(s3Object.getObjectMetadata().getContentType()));

//         // 3. [개선] 디코딩된 원본 파일명을 ContentDisposition 빌더에 전달하여 안전하게 헤더를 생성합니다.
//         ContentDisposition contentDisposition = ContentDisposition.builder("attachment")
//                 .filename(originalFileName, StandardCharsets.UTF_8)
//                 .build();
//         headers.setContentDisposition(contentDisposition);

//         Resource resource = new InputStreamResource(inputStream);
//         return ResponseEntity.ok().headers(headers).body(resource);
//     }

//     @Override
//     public void deleteFile(String storedFileName) {
//         amazonS3Client.deleteObject(bucket, storedFileName);
//     }
// }
