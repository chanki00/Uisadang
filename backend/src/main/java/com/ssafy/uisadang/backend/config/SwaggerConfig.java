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

    @Bean
    public GroupedOpenApi memberApi() {
        return GroupedOpenApi.builder()
                .group("member-api")
                .pathsToMatch("/v1/member/**")
                .build();
    }

    @Bean
    public GroupedOpenApi meetingApi() {
        return GroupedOpenApi.builder()
                .group("meeting-api")
                .pathsToMatch("/v1/meeting/**")
                .build();
    }

    @Bean
    public GroupedOpenApi agendaApi() {
        return GroupedOpenApi.builder()
                .group("agenda-api")
                .pathsToMatch("/v1/agenda/**")
                .build();
    }

    @Bean
    public GroupedOpenApi JujuListFileApi() {
        return GroupedOpenApi.builder()
                .group("juju-list-file-api")
                .pathsToMatch("/v1/juju-list-file/**")
                .build();
    }

    @Bean
    public GroupedOpenApi ElectronicProxyApi() {
        return GroupedOpenApi.builder()
                .group("electronic-proxy-api")
                .pathsToMatch("/v1/electronic-proxy/**")
                .build();
    }


}
