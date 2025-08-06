// components/VoteResultSummary.tsx
import React, { useEffect, useState } from "react";
import "./VoteResultSummary.css";

interface VoteSummary {
  agenda: string;
  pros: string;
  cons: string;
  abstain: string;
  voteRate: string;
  result: string;
}

const dummyData: VoteSummary[] = [
  {
    agenda: "제1호 재무제표 승인",
    pros: "892표 (90.4%)",
    cons: "67표 (6.8%)",
    abstain: "28표 (2.8%)",
    voteRate: "78.96%",
    result: "가결",
  },
  {
    agenda: "제2호 이사 선임",
    pros: "845표 (85.6%)",
    cons: "98표 (9.9%)",
    abstain: "44표 (4.5%)",
    voteRate: "78.96%",
    result: "가결",
  },
  {
    agenda: "제3호 감사 선임",
    pros: "923표 (93.5%)",
    cons: "42표 (4.3%)",
    abstain: "22표 (2.2%)",
    voteRate: "78.96%",
    result: "가결",
  },
];

const VoteResultSummary = () => {
  const [voteData, setVoteData] = useState<VoteSummary[]>([]);

  useEffect(() => {
    // ✅ 실제 백엔드 연동 시 사용하는 코드
    /*
    fetch("/api/vote-results")
      .then((res) => res.json())
      .then((data) => setVoteData(data));
    */
    // 더미 데이터 세팅
    setVoteData(dummyData);
  }, []);

  return (
    <div className="vote-result-summary">
      <div className="vote-header-row">
        <h4>안건별 투표 결과</h4>
        <div className="button-group">
          <button className="download-btn">⬇ Excel</button>
          <button className="download-btn">📄 PDF</button>
        </div>
      </div>

      <table className="result-table">
        <thead>
          <tr>
            <th>안건</th>
            <th>찬성</th>
            <th>반대</th>
            <th>기권</th>
            <th>투표율</th>
            <th>결과</th>
          </tr>
        </thead>
        <tbody>
          {voteData.map((row, idx) => (
            <tr key={idx}>
              <td>{row.agenda}</td>
              <td>{row.pros}</td>
              <td>{row.cons}</td>
              <td>{row.abstain}</td>
              <td>{row.voteRate}</td>
              <td>
                <span className="badge">{row.result}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VoteResultSummary;
