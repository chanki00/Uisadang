package com.ssafy.uisadang.backend.service;

import java.util.Map;

public interface QuorumService {
    void increaseMeetingQuorum(Long meetingId, String jujuNum, Long quorum);
    void increaseAgendaQuorum(Long agendaId, String jujuNum, Long quorum);

    // 초기 스냅샷 조회
    Map<String, Object> getMeetingQuorumSnapshot(Long meetingId);
    Map<String, Object> getAgendaQuorumSnapshot(Long agendaId);

    void initMeetingQuorumFromDb(Long meetingId);
    void initAgendaQuorumFromDb(Long agendaId);
}
