package com.ssafy.uisadang.backend.ai.dto;

public class ChatResponseDto {

    private String answer;

    // 서비스 레이어에서 응답 객체를 쉽게 생성하기 위한 생성자입니다.
    public ChatResponseDto(String answer) {
        this.answer = answer;
    }

    // Getter와 Setter
    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }
}
