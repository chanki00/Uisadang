// components/MeetingResult/molecules/VoteParticipationList.tsx
import React, { useEffect, useMemo, useState } from "react";
import "./VoteParticipationList.css";

/** ===== 타입 ===== */
export interface VoteHistory {
  shareholderId: string;   // 주주번호
  shareholderName: string; // 주주명
  pros: number;            // 찬성 주식수
  cons: number;            // 반대 주식수
  abstain: number;         // 기권 주식수
}

export interface Agenda {
  id: string;
  title: string;
}

interface Props {
  /** 안건 드롭다운 목록 */
  agendas?: Agenda[];
  /** 안건별 참여내역 맵: key=agendaId, value=해당 안건의 주주별 찬/반/기권 집계 */
  itemsByAgenda?: Record<string, VoteHistory[]>;
}

/** ===== 더미 ===== */
const dummyAgendas: Agenda[] = [
  { id: "1", title: "제1호 재무제표 승인" },
  { id: "2", title: "제2호 이사 선임" },
  { id: "3", title: "제3호 감사 선임" },
];

const dummyData: Record<string, VoteHistory[]> = {
  "1": [
    { shareholderId: "001", shareholderName: "김주주", pros: 120, cons: 0, abstain: 0 },
    { shareholderId: "002", shareholderName: "이주주", pros: 90, cons: 10, abstain: 0 },
  ],
  "2": [
    { shareholderId: "001", shareholderName: "김주주", pros: 100, cons: 0, abstain: 0 },
    { shareholderId: "003", shareholderName: "박주주", pros: 0, cons: 100, abstain: 0 },
  ],
  "3": [
    { shareholderId: "002", shareholderName: "이주주", pros: 80, cons: 10, abstain: 10 },
    { shareholderId: "004", shareholderName: "최주주", pros: 90, cons: 0, abstain: 10 },
  ],
};

const VoteParticipationList: React.FC<Props> = ({ agendas, itemsByAgenda }) => {
  const agendaList = useMemo(() => (agendas && agendas.length > 0 ? agendas : dummyAgendas), [agendas]);
  const source = useMemo(
    () => (itemsByAgenda && Object.keys(itemsByAgenda).length > 0 ? itemsByAgenda : dummyData),
    [itemsByAgenda]
  );

  const [selectedAgendaId, setSelectedAgendaId] = useState<string>(agendaList[0]?.id ?? "1");
  const [voteList, setVoteList] = useState<VoteHistory[]>([]);

  // agendas가 바뀌면 선택값을 첫 번째로 리셋
  useEffect(() => {
    const first = agendaList[0]?.id ?? "1";
    setSelectedAgendaId(first);
  }, [agendaList]);

  // 선택된 안건의 데이터 바인딩
  useEffect(() => {
    setVoteList(source[selectedAgendaId] || []);
  }, [selectedAgendaId, source]);

  return (
    <div className="vote-participation-list">
      <div className="participant-header-row">
        <select
          className="agenda-dropdown"
          value={selectedAgendaId}
          onChange={(e) => setSelectedAgendaId(e.target.value)}
        >
          {agendaList.map((a) => (
            <option key={a.id} value={a.id}>{a.title}</option>
          ))}
        </select>
      </div>

      <table className="participant-table">
        <thead>
          <tr>
            <th>주주번호</th>
            <th>주주명</th>
            <th>찬성 주식수</th>
            <th>반대 주식수</th>
            <th>기권 주식수</th>
          </tr>
        </thead>
        <tbody>
          {voteList.map((voter, idx) => (
            <tr key={idx}>
              <td>{voter.shareholderId}</td>
              <td>{voter.shareholderName}</td>
              <td>{voter.pros}</td>
              <td>{voter.cons}</td>
              <td>{voter.abstain}</td>
            </tr>
          ))}
          {voteList.length === 0 && (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: '#6b7280' }}>
                데이터가 없습니다.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default VoteParticipationList;
