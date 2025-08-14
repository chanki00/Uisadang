package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.JujuListFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JujuListFileRepository extends JpaRepository<JujuListFile, Long> {

    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 주주명부 파일 정보를 조회합니다.
     * @param meetingId 조회할 총회의 ID
     * @return JujuListFile 엔티티 리스트
     */
    List<JujuListFile> findByMeetingId(Long meetingId);

    /**
     * (추가된 메서드)
     * 특정 제출자(Submitter)가 제출한 모든 주주명부 파일 정보를 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "submitter.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return JujuListFile 엔티티 리스트
     */
    List<JujuListFile> findBySubmitterId(Long submitterId);

}
