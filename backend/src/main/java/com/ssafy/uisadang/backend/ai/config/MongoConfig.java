//package com.ssafy.uisadang.backend.ai.config;
//
//import com.mongodb.ConnectionString;
//import com.mongodb.MongoClientSettings;
//import com.mongodb.ServerApi;
//import com.mongodb.ServerApiVersion;
//import com.mongodb.client.MongoClient;    
//import com.mongodb.client.MongoClients;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.data.mongodb.core.MongoTemplate;
//import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;
//
//@Configuration
//@EnableMongoRepositories(basePackages = "com.ssafy.uisadang.backend.ai.repository") // Repository 패키지명으로 변경
//public class MongoConfig {
//
//    // application.yml에서 정의된 MongoDB URI를 직접 주입받습니다.
//    @Value("${spring.data.mongodb.uri}")
//    private String mongoUri;
//
//    @Bean
//    public MongoClient mongoClient() {
//        // URI가 제대로 주입되었는지 로그로 확인
//        System.out.println("MongoDB URI injected: " + mongoUri);
//
//        // ConnectionString 객체를 사용하여 MongoDB URI 파싱
//        ConnectionString connectionString = new ConnectionString(mongoUri);
//
//        // ServerApi (선택 사항: MongoDB Atlas나 특정 환경에서 필요)
//        ServerApi serverApi = ServerApi.builder()
//                .version(ServerApiVersion.V1)
//                .build();
//
//        // MongoClientSettings 빌더를 사용하여 설정 구성
//        MongoClientSettings mongoClientSettings = MongoClientSettings.builder()
//                .applyConnectionString(connectionString)
//                .serverApi(serverApi) // 필요시 주석 해제
//                .build();
//
//        // MongoClient 인스턴스 생성
//        return MongoClients.create(mongoClientSettings);
//    }
//
//    @Bean
//    public MongoTemplate mongoTemplate() {
//        // MongoTemplate 생성 시 데이터베이스 이름을 명시해야 할 수 있습니다.
//        // URI에서 데이터베이스 이름을 추출하거나, 별도의 속성으로 정의할 수 있습니다.
//        // 여기서는 URI에서 데이터베이스 이름을 추출하는 예시입니다.
//        String databaseName = new ConnectionString(mongoUri).getDatabase();
//        if (databaseName == null || databaseName.isEmpty()) {
//            throw new IllegalArgumentException("Database name must be specified in the MongoDB URI.");
//        }
//        return new MongoTemplate(mongoClient(), databaseName);
//    }
//}
