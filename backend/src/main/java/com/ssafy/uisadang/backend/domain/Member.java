package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.UserRole;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "members")
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column
    private String uuid;

    @Column
    private String name;

    @Column(unique = true)
    private String email;

    @Column
    private String provider;

    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;

    @Column
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.role == null) {
            this.role = UserRole.USER;  // 기본값 USER로 설정
        }
    }

    @OneToMany(mappedBy = "member") // mappedBy는 MeetingJuju의 member 필드명
    private List<MeetingJuju> meetingJujuList = new ArrayList<>();
}
