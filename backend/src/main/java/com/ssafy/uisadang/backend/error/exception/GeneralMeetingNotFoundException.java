package com.ssafy.uisadang.backend.GeneralMeeting.exception;

public class GeneralMeetingNotFoundException extends RuntimeException {
    public GeneralMeetingNotFoundException() {
        super("총회를 찾을 수 없습니다.");
    }
    public GeneralMeetingNotFoundException(String message) {
        super(message);
    }
}
