// package com.ssafy.uisadang.backend.config;

// import com.amazonaws.auth.AWSCredentials;
// import com.amazonaws.auth.AWSStaticCredentialsProvider;
// import com.amazonaws.auth.BasicAWSCredentials;
// import com.amazonaws.services.s3.AmazonS3;
// import com.amazonaws.services.s3.AmazonS3ClientBuilder;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.context.annotation.Bean;
// import org.springframework.context.annotation.Configuration;

// @Configuration
// public class S3Config {

//     // application.yml에서 설정한 값들을 @Value 어노테이션을 통해 가져옵니다.
//     @Value("${cloud.aws.credentials.access-key}")
//     private String accessKey;

//     @Value("${cloud.aws.credentials.secret-key}")
//     private String secretKey;

//     @Value("${cloud.aws.region.static}")
//     private String region;

//     @Bean
//     public AmazonS3 amazonS3Client() {
//         // AWS 자격 증명 객체를 생성합니다.
//         AWSCredentials credentials = new BasicAWSCredentials(accessKey, secretKey);

//         // 자격 증명과 리전 정보를 기반으로 AmazonS3 클라이언트 빌더를 설정하고,
//         // 최종적으로 S3 클라이언트 객체를 생성하여 반환합니다.
//         return AmazonS3ClientBuilder
//                 .standard()
//                 .withCredentials(new AWSStaticCredentialsProvider(credentials))
//                 .withRegion(region)
//                 .build();
//     }
// }
