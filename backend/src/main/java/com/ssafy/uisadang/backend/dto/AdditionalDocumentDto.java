package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty; // JsonProperty 임포트
import com.ssafy.uisadang.backend.domain.AdditionalDocument;
import com.ssafy.uisadang.backend.domain.Meeting; // Meeting 엔티티 임포트
import com.ssafy.uisadang.backend.domain.Member;   // Member 엔티티 임포트
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdditionalDocumentDto {

    // 서버에서만 읽는 필드 (클라이언트에서 보내지 않음)
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private LocalDateTime createdAt; // LocalDateTime 임포트 필요


    // 클라이언트에서 필수로 보내야 하는 필드
    @NotNull(message = "Meeting ID cannot be null")
    private Long meetingId;

    @NotNull(message = "Member ID cannot be null")
    private Long memberId;

    @Size(max = 255, message = "File name cannot exceed 255 characters")
    private String fileName;

    @Size(max = 2048, message = "File path cannot exceed 2048 characters")
    private String filePath;

    /**
     * DTO를 엔티티로 변환하는 메서드입니다.
     * 새로운 AdditionalDocument 엔티티를 생성할 때 사용됩니다.
     *
     * @return AdditionalDocument 엔티티 객체
     */
    public AdditionalDocument toEntity() {
        return AdditionalDocument.builder()
                // id와 createdAt은 DB에서 자동 생성되므로 여기서는 설정하지 않습니다.
                // ServiceImpl에서 실제 Meeting, Member 엔티티를 조회하여 설정하므로,
                // 여기서는 ID를 가진 프록시 객체를 만들어도 되지만, null로 두어도 무방합니다.
                .meeting(meetingId != null ? Meeting.builder().id(this.meetingId).build() : null)
                .member(memberId != null ? Member.builder().id(this.memberId).build() : null)
                .fileName(this.fileName)
                .filePath(this.filePath)
                .build();
    }

    /**
     * 엔티티를 DTO로 변환하는 정적 팩토리 메서드입니다.
     * 조회 결과를 클라이언트에 반환할 때 사용됩니다.
     *
     * @param entity 변환할 AdditionalDocument 엔티티
     * @return 변환된 AdditionalDocumentDto 객체
     */
    public static AdditionalDocumentDto fromEntity(AdditionalDocument entity) {
        if (entity == null) {
            return null;
        }
        return AdditionalDocumentDto.builder()
                .id(entity.getId())
                .meetingId(entity.getMeeting() != null ? entity.getMeeting().getId() : null)
                .memberId(entity.getMember() != null ? entity.getMember().getId() : null)
                .fileName(entity.getFileName())
                .filePath(entity.getFilePath())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
