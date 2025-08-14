// src/types/juju.ts
export type JujuDto = {
  id: number;
  jujuListFileId: number;
  meetingId: number;
  jujuNum: string;
  jujuName: string;
  stocks: number;      // 의결권수
  stockType: string;
};

export type AgendaJuju = {
  memberId: number;
  meetingId: number;
  agendaId: number;
  jujuNum: string;
  stocks: number;      // 이 안건에서 행사한 수량(분배투표 시 일부일 수 있음)
  voting: number;      // 사용처 정의에 따름
  splitVoteYn: boolean;
  votedYn: boolean;
};

// 서버가 제공해야 할 요약 응답 타입
export type AttendanceSummary = {
  preVoted: number;     // 사전투표 합계(의결권수)
  realTime: number;     // 실시간 입장 합계(의결권수)
  total: number;        // 합
  denominator: number;  // 총 의결권수(= 총회주주 stocks 합)
  attendanceRate: number; // %
};
