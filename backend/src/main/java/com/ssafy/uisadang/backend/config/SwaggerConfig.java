package com.ssafy.uisadang.backend.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@SecurityScheme(
        name = "bearerAuth", // 헤더명
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",      // Bearer 방식
        bearerFormat = "JWT",   // JWT라고 명시(생략해도 무관)
        in = SecuritySchemeIn.HEADER
)

@Configuration
public class SwaggerConfig {

    @Value("${VITE_BACKEND_BASE_URL}")
    String backendBaseUrl;

   @Bean
    public OpenAPI openAPI() {
        // 👇 Server 객체를 메서드 안에서 생성하고
        Server server = new Server().url(backendBaseUrl).description("운영 서버");

        // 👇 .addServersItem()을 사용하여 OpenAPI 객체에 등록합니다.
        return new OpenAPI()
                .addServersItem(server) // 이 줄을 추가하는 것이 핵심입니다.
                .components(new Components())
                .info(new Info()
                        .title("API Test")
                        .description("API 문서 예시입니다.")
                        .version("1.0.0")
                );
    }

    @Bean
    public GroupedOpenApi FileApi() {
        return GroupedOpenApi.builder()
                .group("0. 파일 API")
                .pathsToMatch("/v1/file/**")
                .addOpenApiCustomizer(openApi ->
                        openApi.addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                )
                .build();
    }
        

    @Bean
    public GroupedOpenApi memberApi() {
        return GroupedOpenApi.builder()
                .group("1. 회원-API")
                .pathsToMatch("/v1/member/**")
                .addOpenApiCustomizer(openApi ->
                        openApi.addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                )
                .build();
    }

    @Bean
    public GroupedOpenApi meetingApi() {
        return GroupedOpenApi.builder()
                .group("2. 총회-API")
                .pathsToMatch("/v1/meeting/**")
                .build();
    }

    @Bean
    public GroupedOpenApi MeetingJujuApi() {
        return GroupedOpenApi.builder()
                .group("2.1 총회 주주-api")
                .pathsToMatch("/v1/meeting/juju/**")
                .build();
    }

    @Bean
    public GroupedOpenApi agendaApi() {
        return GroupedOpenApi.builder()
                .group("3. 안건-API")
                .pathsToMatch("/v1/agenda/**")
                .build();
    }

    @Bean
    public GroupedOpenApi AgendaJujuApi() {
        return GroupedOpenApi.builder()
                .group("3.1 안건 주주-API")
                .pathsToMatch("/v1/agenda/juju/**")
                .build();
    }

    @Bean
    public GroupedOpenApi ProxyRelationshipApi() {
        return GroupedOpenApi.builder()
                .group("4. 위임 관계-API")
                .pathsToMatch("/v1/proxy/**")
                .build();
    }

    @Bean
    public GroupedOpenApi RelatedJujuApi() {
        return GroupedOpenApi.builder()
                .group("5. 이해관계자-API")
                .pathsToMatch("/v1/related/juju/**")
                .build();
    }

    @Bean
    public GroupedOpenApi SplitVoteRelationshipApi() {
        return GroupedOpenApi.builder()
                .group("6. 불통일 행사 관계-API")
                .pathsToMatch("/v1/split-vote/**")
                .build();
    }



    @Bean
    public GroupedOpenApi JujuApi() {
        return GroupedOpenApi.builder()
                .group("8. 주주 목록-API")
                .pathsToMatch("/v1/juju/**")
                .build();
    }

    @Bean
    public GroupedOpenApi PollApi() {
        return GroupedOpenApi.builder()
                .group("9. 투표-API")
                .pathsToMatch("/v1/poll/**")
                .build();
    }

    @Bean
    public GroupedOpenApi VoteApi() {
        return GroupedOpenApi.builder()
                .group("9.1. 투표 조회-API")
                .pathsToMatch("/v1/vote/**")
                .build();
    }

    @Bean
    public GroupedOpenApi MeetingStatusApi() {
        return GroupedOpenApi.builder()
                .group("회의 - 주주총회 참가자 상태 조회-API")
                .pathsToMatch("/v1/participant-status/**")
                .build();
    }

    @Bean
    public GroupedOpenApi RoomApi() {
        return GroupedOpenApi.builder()
                .group("회의 - 주주총회-API")
                .pathsToMatch("/v1/room/**")
                .build();
    }

    @Bean
    public GroupedOpenApi SpeakingRequestApi() {
        return GroupedOpenApi.builder()
                .group("회의 - 발언요청-API")
                .pathsToMatch("/v1/speaking-request/**")
                .build();
    }

    @Bean
    public GroupedOpenApi JujuListFileApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 주주명부")
                .pathsToMatch("/v1/juju-list-file/**")
                .build();
    }

    @Bean
    public GroupedOpenApi ElectronicProxyApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 위임장")
                .pathsToMatch("/v1/proxy-file/**")
                .build();
    }

    @Bean
    public GroupedOpenApi ProposalApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 주주제안서")
                .pathsToMatch("/v1/proposal/**")
                .build();
    }

    @Bean
    public GroupedOpenApi PrequestionApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 사전질의서")
                .pathsToMatch("/v1/prequestion/**")
                .build();
    }


    @Bean
    public GroupedOpenApi SplitVoteApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 불통일 행사")
                .pathsToMatch("/v1/split-vote-file/**")
                .build();
    }

    @Bean
    public GroupedOpenApi RelatedApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 이해관계 신고")
                .pathsToMatch("/v1/related-file/**")
                .build();
    }

    @Bean
    public GroupedOpenApi AdditonalDocumentApi() {
        return GroupedOpenApi.builder()
                .group("문서 - 기타 서류")
                .pathsToMatch("/v1/additional-document/**")
                .build();
    }

    @Bean
    public GroupedOpenApi ChatApi() {
        return GroupedOpenApi.builder()
                .group("AI - 챗봇 서비스")
                .pathsToMatch("/v1/chat/**")
                .build();
    }
    
}
