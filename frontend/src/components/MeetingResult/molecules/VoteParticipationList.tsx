import React, { useEffect, useMemo, useState } from "react";
import "./VoteParticipationList.css";

export interface Agenda {
  id: string;   // 문자열 id (ex. "1")
  title: string;
}

export interface VoteHistory {
  shareholderNo: string;     // 주주번호
  shareholderName: string;   // 주주명
  pros: number;              // 찬성 주식수
  cons: number;              // 반대 주식수
  abstain: number;           // 기권 주식수
}

interface Props {
  /** 화면 상단 드롭다운에 표시할 안건 목록 */
  agendas?: Agenda[];
  /** 안건ID별 참여 내역 (key = agenda.id) */
  itemsByAgenda?: Record<string, VoteHistory[]>;
}

const VoteParticipationList: React.FC<Props> = ({ agendas, itemsByAgenda }) => {
  const firstAgendaId = useMemo(() => (agendas && agendas[0]?.id) || "", [agendas]);
  const [currentAgenda, setCurrentAgenda] = useState<string>(firstAgendaId);

  useEffect(() => {
    // agendas가 갱신되면 첫 번째 안건으로 초기화
    setCurrentAgenda(firstAgendaId);
  }, [firstAgendaId]);

  const rows: VoteHistory[] =
    (itemsByAgenda && currentAgenda && itemsByAgenda[currentAgenda]) || [];

  return (
    <div className="vote-participation-list">
      <div className="participant-header-row">
        <select
          className="agenda-dropdown"
          value={currentAgenda}
          onChange={(e) => setCurrentAgenda(e.target.value)}
        >
          {(agendas || []).map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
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
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5}>데이터가 없습니다.</td>
              </tr>
            ) : (
              rows.map((h, idx) => (
                <tr key={`${h.shareholderNo}-${idx}`}>
                  <td>{h.shareholderNo}</td>
                  <td>{h.shareholderName}</td>
                  <td style={{ textAlign: "center" }}>{h.pros.toLocaleString()}</td>
                  <td style={{ textAlign: "center" }}>{h.cons.toLocaleString()}</td>
                  <td style={{ textAlign: "center" }}>{h.abstain.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VoteParticipationList;
