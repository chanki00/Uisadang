package com.ssafy.uisadang.backend.error.exception;

public class InvalidMeetingArgumentException extends RuntimeException {
    public InvalidMeetingArgumentException(String message) {
        super(message);
    }
}
