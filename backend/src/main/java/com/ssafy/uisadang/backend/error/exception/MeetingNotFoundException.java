package com.ssafy.uisadang.backend.error.exception;

public class MeetingNotFoundException extends RuntimeException {
    public MeetingNotFoundException() {
        super("총회를 찾을 수 없습니다.");
    }
    public MeetingNotFoundException(String message) {
        super(message);
    }
}
