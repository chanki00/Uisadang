package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.AdditionalDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AdditionalDocumentRepository extends JpaRepository<AdditionalDocument, Long> {
    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 추가 서류를 조회합니다.
     * 이는 총회 기준으로 서류를 조회하는 가장 일반적인 방법입니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return 해당 총회에 속하는 AdditionalDocument 엔티티 리스트 (없으면 빈 리스트)
     */
    List<AdditionalDocument> findByMeetingId(Long meetingId);

    /**
     * 특정 회원(Member) ID가 업로드한 모든 추가 서류를 조회합니다.
     * 이는 특정 회원이 생성한 서류를 조회하는 일반적인 방법입니다.
     *
     * @param memberId 조회할 회원의 ID
     * @return 해당 회원이 업로드한 AdditionalDocument 엔티티 리스트 (없으면 빈 리스트)
     */
    List<AdditionalDocument> findByMemberId(Long memberId);

    /**
     * 특정 총회(Meeting) ID에 속하면서, 특정 회원(Member) ID가 업로드한 추가 서류를 조회합니다.
     * 두 가지 기준을 모두 만족하는 서류를 찾을 때 사용합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @param memberId 조회할 회원의 ID
     * @return 해당 총회에 속하고 해당 회원이 업로드한 AdditionalDocument 엔티티 리스트 (없으면 빈 리스트)
     */
    List<AdditionalDocument> findByMeetingIdAndMemberId(Long meetingId, Long memberId);
}
