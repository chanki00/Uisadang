package com.ssafy.uisadang.backend.repository;

import com.ssafy.uisadang.backend.domain.VoteResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface VoteResultRepository extends JpaRepository<VoteResult, Long> {
    // 최종 집계 UPSERT (vote_result 테이블)
    @Modifying
    @Transactional
    @Query(value = """
        INSERT INTO vote_result (agenda_id, approval, opposite, abstain, quorum, attend_stocks, vote_stocks)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
        ON CONFLICT (agenda_id)
        DO UPDATE SET
          approval      = EXCLUDED.approval,
          opposite      = EXCLUDED.opposite,
          abstain       = EXCLUDED.abstain,
          quorum        = EXCLUDED.quorum,
          attend_stocks = EXCLUDED.attend_stocks,
          vote_stocks   = EXCLUDED.vote_stocks
        """, nativeQuery = true)
    void upsertResult(Long agendaId, Long approval, Long opposite, Long abstain, Long quorum, Long attendStocks,
                      Long voteStocks);

    VoteResult findVoteResultByAgendaId(Long agendaId);
}
