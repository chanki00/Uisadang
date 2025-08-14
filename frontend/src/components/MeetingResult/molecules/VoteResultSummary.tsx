import React from "react";
import "./VoteResultSummary.css";

export type Percent = string | number;

export interface VoteSummary {
  agendaTitle: string;
  agree: number;
  disagree: number;
  abstain: number;
  turnoutRate?: Percent;    // "78.96%" or 0.7896
  agreeRate?: Percent;      // "89.0%"  etc. (옵션)
  disagreeRate?: Percent;
  abstainRate?: Percent;
  result: string;           // "가결" 등
}

interface Props {
  /** 안건별 투표 요약 데이터 */
  data?: VoteSummary[];     // 없으면 더미 표시
}

const fmtNum = (n: number | undefined) =>
  typeof n === "number" ? n.toLocaleString() : "-";

const fmtRate = (r?: Percent) => {
  if (r == null) return "-";
  if (typeof r === "string") return r;
  // 숫자면 0~1로 들어왔다고 가정하고 퍼센트로 변환
  return `${(r * 100).toFixed(2)}%`;
};

const dummy: VoteSummary[] = [
  {
    agendaTitle: "제1호 재무제표 승인",
    agree: 890,
    disagree: 68,
    abstain: 42,
    turnoutRate: "78.96%",
    agreeRate: "89.0%",
    disagreeRate: "6.8%",
    abstainRate: "4.2%",
    result: "가결",
  },
  {
    agendaTitle: "제2호 이사 선임",
    agree: 820,
    disagree: 140,
    abstain: 40,
    turnoutRate: "76.10%",
    agreeRate: "82.0%",
    disagreeRate: "14.0%",
    abstainRate: "4.0%",
    result: "가결",
  },
  {
    agendaTitle: "제3호 감사 선임",
    agree: 760,
    disagree: 200,
    abstain: 40,
    turnoutRate: "73.45%",
    agreeRate: "76.0%",
    disagreeRate: "20.0%",
    abstainRate: "4.0%",
    result: "가결",
  },
];

const VoteResultSummary: React.FC<Props> = ({ data }) => {
  const rows = Array.isArray(data) && data.length > 0 ? data : dummy;

  return (
    <div className="vote-result-summary">
      <div className="vote-header-row">
        <h4>안건별 투표 결과</h4>
        <div className="button-group">
          <button className="download-btn">⇩ Excel</button>
          <button className="download-btn">📄 PDF</button>
        </div>
      </div>

      <div className="table-wrap">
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
            {rows.map((r, idx) => (
              <tr key={`${r.agendaTitle}-${idx}`}>
                <td>{r.agendaTitle}</td>
                <td>
                  {fmtNum(r.agree)}표 {r.agreeRate ? `(${fmtRate(r.agreeRate)})` : ""}
                </td>
                <td>
                  {fmtNum(r.disagree)}표 {r.disagreeRate ? `(${fmtRate(r.disagreeRate)})` : ""}
                </td>
                <td>
                  {fmtNum(r.abstain)}표 {r.abstainRate ? `(${fmtRate(r.abstainRate)})` : ""}
                </td>
                <td>{fmtRate(r.turnoutRate)}</td>
                <td>
                  <span className="badge">{r.result}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VoteResultSummary;
