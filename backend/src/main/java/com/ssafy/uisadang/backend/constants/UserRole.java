package com.ssafy.uisadang.backend.constants;

public enum UserRole {
    ADMIN("ADMIN"),
    USER("USER");

    private final String code;

    UserRole(String code) {
        this.code = code;
    }

    public String code() {
        return code;
    }

}
