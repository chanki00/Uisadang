// components/VoteParticipationList.tsx
import React, { useEffect, useState } from "react";
import "./VoteParticipationList.css";

interface VoteHistory {
  shareholderId: string;
  shareholderName: string;
  pros: number;
  cons: number;
  abstain: number;
}

const dummyAgendas = [
  { id: "1", title: "제1호 재무제표 승인" },
  { id: "2", title: "제2호 이사 선임" },
  { id: "3", title: "제3호 감사 선임" },
];

const dummyData: Record<string, VoteHistory[]> = {
  "1": [
    { shareholderId: "001", shareholderName: "김주주", pros: 100, cons: 0, abstain: 0 },
    { shareholderId: "002", shareholderName: "이주주", pros: 50, cons: 30, abstain: 20 },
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

const VoteParticipationList = () => {
  const [selectedAgendaId, setSelectedAgendaId] = useState("1");
  const [voteList, setVoteList] = useState<VoteHistory[]>([]);

  useEffect(() => {
    // ✅ 실제 데이터 받아올 때 사용할 코드
    /*
    fetch(`/api/vote-participation?agendaId=${selectedAgendaId}`)
      .then((res) => res.json())
      .then((data) => setVoteList(data));
    */
    setVoteList(dummyData[selectedAgendaId] || []);
  }, [selectedAgendaId]);

  return (
    <div className="vote-participation-list">
      <div className="participant-header-row">
        <select
          className="agenda-dropdown"
          value={selectedAgendaId}
          onChange={(e) => setSelectedAgendaId(e.target.value)}
        >
          {dummyAgendas.map((agenda) => (
            <option key={agenda.id} value={agenda.id}>
              {agenda.title}
            </option>
          ))}
        </select>
      </div>

      <table className="participation-table">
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
        </tbody>
      </table>
    </div>
  );
};

export default VoteParticipationList;
