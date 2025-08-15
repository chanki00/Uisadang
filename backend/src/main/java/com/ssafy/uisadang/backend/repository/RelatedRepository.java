package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.Related;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RelatedRepository extends JpaRepository<Related, Long> {

    /**
     * 특정 총회(Meeting) ID에 해당하는 모든 이해관계자 신고를 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "meeting.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param meetingId 조회할 총회의 ID
     * @return Related 엔티티 리스트
     */
    List<Related> findByMeetingId(Long meetingId);

    /**
     * 특정 안건(Agenda) ID에 해당하는 모든 이해관계자 신고를 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "agenda.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param agendaId 조회할 안건의 ID
     * @return Related 엔티티 리스트
     */
    List<Related> findByAgendaId(Long agendaId);

    /**
     * 특정 주주 번호(JujuNum)에 해당하는 모든 이해관계자 신고를 조회합니다.
     *
     * @param jujuNum 조회할 주주의 번호
     * @return Related 엔티티 리스트
     */
    List<Related> findByJujuNum(String jujuNum);

    /**
     * (추가된 메서드)
     * 특정 제출자(Submitter) ID에 해당하는 모든 이해관계자 신고를 조회합니다.
     * Spring Data JPA가 메서드 이름을 분석하여 "submitter.id"를 기준으로 쿼리를 생성합니다.
     *
     * @param submitterId 조회할 제출자의 ID
     * @return Related 엔티티 리스트
     */
    List<Related> findBySubmitterId(Long submitterId);

    @Query("""
        select distinct r.agenda.id
        from Related r
        join RelatedJuju rj on rj.related = r
        where r.meeting.id = :meetingId
          and rj.jujuNum = :jujuNum
    """)
    List<Long> findAgendaIdsByMeetingIdAndJujuNum(@Param("meetingId") Long meetingId,
                                                  @Param("jujuNum") String jujuNum);
}