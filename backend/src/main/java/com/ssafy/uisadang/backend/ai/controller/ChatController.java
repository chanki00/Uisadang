package com.ssafy.uisadang.backend.ai.controller;

import com.ssafy.uisadang.backend.ai.dto.ChatRequestDto;
import com.ssafy.uisadang.backend.ai.dto.ChatResponseDto;
import com.ssafy.uisadang.backend.ai.service.ChatService;
import com.ssafy.uisadang.backend.oauth2.CustomOAuth2User;
import com.ssafy.uisadang.backend.oauth2.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "AI 챗봇", description = "AI 챗봇 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/chat")
public class ChatController {

    private final ChatService chatService;

    @Operation(summary = "AI 챗봇과 대화", description = "사용자의 메시지를 AI 챗봇에게 전달하고 답변을 받습니다. 대화 내용은 사용자별로 Redis에 저장되어 맥락이 유지됩니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "챗봇 응답 성공",
                    content = @Content(schema = @Schema(implementation = ChatResponseDto.class))),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자 (로그인 필요)", content = @Content)
    })
    @PostMapping
    public ResponseEntity<ChatResponseDto> chat(
            @RequestBody ChatRequestDto request,
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser) { // 인증된 사용자 정보 주입

        // 주입받은 사용자 정보에서 userId 추출
        Long userId = customUser.getId();

       if(userId== null){
           // 로그인 안됬으면 401 에러
           return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
       }
//        if(userId!= 41){
//            // 임시로 나만 되도록
//            return ResponseEntity.notFound().build();
//        }

        // Service 호출 시 userId 전달
        String botResponse = chatService.getChatResponse(userId, request.getMessage());

        return ResponseEntity.ok(new ChatResponseDto(botResponse));
    }

    @Operation(summary = "챗봇 대화 히스토리 초기화", description = "현재 로그인한 사용자의 챗봇 대화 기록을 삭제하여 초기 상태로 되돌립니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "대화 기록 초기화 성공"),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자")
    })
    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails customUser) {

        chatService.clearChatHistory(customUser.getId());
        return ResponseEntity.ok().build();
    }
}
