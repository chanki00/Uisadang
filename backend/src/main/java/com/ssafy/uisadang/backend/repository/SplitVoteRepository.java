package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import com.ssafy.uisadang.backend.domain.SplitVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository // 이 인터페이스가 Spring의 데이터 접근 계층(Repository)의 일부임을 명시
public interface SplitVoteRepository extends JpaRepository<SplitVote, Long> {

    // Spring Data JPA의 Query Method 기능
    // 메서드 이름만 규칙에 맞게 작성하면, Spring이 알아서 JPQL 쿼리를 생성해 줍니다.

    /**
     * 특정 총회(Meeting)에 접수된 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param meetingId 조회할 총회의 ID
     * @return SplitVote 엔티티 리스트
     */
    List<SplitVote> findByMeetingId(Long meetingId);

    /**
     * 특정 안건(Agenda)에 접수된 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param agendaId 조회할 안건의 ID
     * @return SplitVote 엔티티 리스트
     */
    List<SplitVote> findByAgendaId(Long agendaId);

    /**
     * 특정 주주(Shareholder)가 신청한 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param jujuNum 조회할 주주의 번호
     * @return SplitVote 엔티티 리스트
     */
    List<SplitVote> findByJujuNum(String jujuNum);

    /**
     * 특정 상태(대기, 승인, 반려)의 모든 불통일 의결권 신청 목록을 조회합니다.
     * @param status 조회할 상태 (SplitVoteStatus Enum)
     * @return SplitVote 엔티티 리스트
     */
    List<SplitVote> findByStatus(SplitVoteStatus status);

    /**
     * 특정 총회의 특정 주주가 신청한 불통일 의결권 신청을 조회합니다.
     * (한 주주는 한 총회에 대해 하나의 신청만 할 수 있다고 가정)
     * @param meetingId 조회할 총회의 ID
     * @param jujuNum 조회할 주주의 번호
     * @return Optional<SplitVote>
     */
    Optional<SplitVote> findByMeetingIdAndJujuNum(Long meetingId, String jujuNum);

}
