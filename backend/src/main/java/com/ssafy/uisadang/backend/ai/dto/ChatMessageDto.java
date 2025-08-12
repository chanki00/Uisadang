package com.ssafy.uisadang.backend.ai.dto;

import java.io.Serializable;

// Redis에 객체를 저장하기 위해 Serializable 인터페이스 구현
public class ChatMessageDto implements Serializable {
    private String role;
    private String content;

    // 기본 생성자 (JSON 역직렬화를 위해 필요)
    public ChatMessageDto() {
    }

    public ChatMessageDto(String role, String content) {
        this.role = role;
        this.content = content;
    }

    // Getters and Setters
    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}
