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

}
