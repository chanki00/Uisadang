package com.ssafy.uisadang.backend.ai.service;

public interface ChatService {

    /**
     * 사용자의 메시지를 받아 AI 챗봇의 응답을 반환합니다.
     *
     * @param userId      현재 로그인한 사용자의 ID
     * @param userMessage 사용자가 입력한 질문
     * @return AI 챗봇의 답변 문자열
     */
    String getChatResponse(Long userId, String userMessage);

    /**
     * 특정 사용자의 대화 히스토리를 초기화(삭제)합니다.
     *
     * @param userId 현재 로그인한 사용자의 ID
     */
    void clearChatHistory(Long userId);
}
