package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.uisadang.backend.domain.SpeakingRequest;
import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
@Builder
public class SpeakingRequestDto { // DTO 이름은 이것으로 통일
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private final Long speakingRequestId;
    private final Long meetingId;
    private final Long memberId;
    private final String memberName;
    private final String status;
    private final LocalDateTime requestedAt;
    private final LocalDateTime approvedAt;
    private final LocalDateTime finishedAt;

    // [추가] 엔티티를 DTO로 변환하는 정적 팩토리 메소드
    public static SpeakingRequestDto from(SpeakingRequest entity) {
        return SpeakingRequestDto.builder()
                .speakingRequestId(entity.getId())
                .meetingId(entity.getMeeting().getId())
                .memberId(entity.getMember().getId())
                .memberName(entity.getMember().getName()) // Member 엔티티에 getName()이 있다고 가정
                .status(entity.getStatus().name())
                .requestedAt(entity.getRequestedAt())
                .approvedAt(entity.getApprovedAt())
                .finishedAt(entity.getFinishedAt())
                .build();
    }
}
