package com.ssafy.uisadang.backend.service;

public interface QuorumService {
    void increaseMeetingQuorum(Long meetingId, String jujuNum, Long quorum);
    void increaseAgendaQuorum(Long agendaId, String jujuNum, Long quorum);
}
