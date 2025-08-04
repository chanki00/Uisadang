package com.ssafy.uisadang.backend.converter;

import com.ssafy.uisadang.backend.constants.ApprovalStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true) // 모든 ApprovalStatus 타입에 자동 적용
public class ApprovalStatusConverter implements AttributeConverter<ApprovalStatus, String> {

    // Java Enum -> DB에 저장될 한글 String
    @Override
    public String convertToDatabaseColumn(ApprovalStatus attribute) {
        if (attribute == null) return null;
        return attribute.name(); // "대기", "승인", "반려"
    }

    // DB의 한글 String -> Java Enum
    @Override
    public ApprovalStatus convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return ApprovalStatus.valueOf(dbData);
    }
}
