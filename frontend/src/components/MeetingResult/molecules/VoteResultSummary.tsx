// components/MeetingResult/molecules/VoteResultSummary.tsx
import React, { useEffect, useState } from "react";
import "./VoteResultSummary.css";

/** ===== 타입 ===== */
export interface VoteSummary {
  agenda: string;     // 안건명
  pros: string;       // 찬성 (표수/비율 문자열)
  cons: string;       // 반대
  abstain: string;    // 기권
  voteRate: string;   // 투표율
  result: string;     // 가결/부결 등
}

interface Props {
  /** 백엔드에서 받은 투표 결과 배열.
   *  없으면 더미데이터로 표시(개발 중 안전장치) */
  data?: VoteSummary[];
}

/** ===== 더미 ===== */
const dummyData: VoteSummary[] = [
  {
    agenda: "제1호 재무제표 승인",
    pros: "890표 (89.0%)",
    cons: "68표 (6.8%)",
    abstain: "42표 (4.2%)",
    voteRate: "78.96%",
    result: "가결",
  },
  {
    agenda: "제2호 이사 선임",
    pros: "820표 (82.0%)",
    cons: "140표 (14.0%)",
    abstain: "40표 (4.0%)",
    voteRate: "76.10%",
    result: "가결",
  },
  {
    agenda: "제3호 감사 선임",
    pros: "760표 (76.0%)",
    cons: "200표 (20.0%)",
    abstain: "40표 (4.0%)",
    voteRate: "73.45%",
    result: "가결",
  },
];

const VoteResultSummary: React.FC<Props> = ({ data }) => {
  const [voteData, setVoteData] = useState<VoteSummary[]>([]);

  useEffect(() => {
    setVoteData(Array.isArray(data) && data.length > 0 ? data : dummyData);
  }, [data]);

  return (
    <div className="vote-result-summary">
      <div className="vote-header-row">
        <h4>안건별 투표 결과</h4>
        <div className="button-group">
          <button className="download-btn">⬇ Excel</button>
          <button className="download-btn">📄 PDF</button>
        </div>
      </div>

      <table className="vote-table">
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
