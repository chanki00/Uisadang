package com.ssafy.uisadang.backend.ai.dto;

public class ChatRequestDto {

    private String message;

    // JSON 데이터를 객체로 변환하기 위해 기본 생성자가 필요합니다.
    public ChatRequestDto() {
    }

    // Getter와 Setter
    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
