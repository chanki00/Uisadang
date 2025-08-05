package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.DeclarationOfInterest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository // 이 인터페이스가 데이터 접근 계층(Repository)의 일부임을 명시
public interface DeclarationOfInterestRepository extends JpaRepository<DeclarationOfInterest, Long> {

    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 이해관계자 신고를 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "meeting.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return DeclarationOfInterest 엔티티 리스트
     */
    List<DeclarationOfInterest> findByMeetingId(Long meetingId);

    /**
     * 특정 안건(Agenda) ID에 해당하는 모든 이해관계자 신고를 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "agenda.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param agendaId 조회할 안건의 ID
     * @return DeclarationOfInterest 엔티티 리스트
     */
    List<DeclarationOfInterest> findByAgendaId(Long agendaId);

    /**
     * 특정 주주 번호(JujuNum)에 해당하는 모든 이해관계자 신고를 조회합니다.
     *
     * @param jujuNum 조회할 주주의 번호
     * @return DeclarationOfInterest 엔티티 리스트
     */
    List<DeclarationOfInterest> findByJujuNum(String jujuNum);

}
