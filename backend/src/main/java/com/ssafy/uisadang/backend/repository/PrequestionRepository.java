package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Prequestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrequestionRepository extends JpaRepository<Prequestion, Long> {

    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 사전 질문을 조회합니다.
     * @param meetingId 조회할 총회의 ID
     * @return Prequestion 엔티티 리스트
     */
    List<Prequestion> findByMeetingId(Long meetingId);

    /**
     * 특정 주주 번호(jujuNum)로 제출된 모든 사전 질문을 조회합니다.
     * @param jujuNum 조회할 주주의 번호
     * @return Prequestion 엔티티 리스트
     */
    List<Prequestion> findByJujuNum(String jujuNum);

    /**
     * (추가된 메서드)
     * 특정 제출자(Submitter)가 제출한 모든 사전 질문을 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "submitter.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return Prequestion 엔티티 리스트
     */
    List<Prequestion> findBySubmitterId(Long submitterId);

}
