package com.ssafy.uisadang.backend.ai.controller;

import com.ssafy.uisadang.backend.ai.dto.ChatRequestDto;
import com.ssafy.uisadang.backend.ai.dto.ChatResponseDto;
import com.ssafy.uisadang.backend.ai.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/chat")
public class ChatController {

    private final ChatService chatService;

    @Autowired
    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ChatResponseDto> chat(@RequestBody ChatRequestDto request) {
        // ChatService는 이제 사용자의 'message'만 받습니다.
        String botResponse = chatService.getChatResponse(request.getMessage());
        // 응답 DTO에 AI 답변을 담아 반환합니다.
        return ResponseEntity.ok(new ChatResponseDto(botResponse));
    }
}
