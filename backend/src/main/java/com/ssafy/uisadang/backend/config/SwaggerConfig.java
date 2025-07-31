package com.ssafy.uisadang.backend.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .components(new Components())
                .info(new Info()
                        .title("API Test")
                        .description("API 문서 예시입니다.")
                        .version("1.0.0")
                );
    }

//    @Bean
//    public GroupedOpenApi memberApi() {
//        return GroupedOpenApi.builder()
//                .group("member-api")
//                .pathsToMatch("/api/v1/members/**")
//                .build();
//    }

    @Bean
    public GroupedOpenApi meetingApi() {
        return GroupedOpenApi.builder()
                .group("meeting-api")
                .pathsToMatch("/api/v1/meetings/**")
                .build();
    }

}
