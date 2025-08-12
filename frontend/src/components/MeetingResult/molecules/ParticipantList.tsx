// components/MeetingResult/molecules/ParticipantList.tsx
import React from "react";
import "./ParticipantList.css";

export interface Participant {
  id?: number;
  meetingId?: number;
  jujuNum: string;
  jujuName: string;
  stocks: number;
  stockType?: string;
}

interface Props {
  data?: Participant[];
}

const ParticipantList: React.FC<Props> = ({ data = [] }) => {
  const items = [...data].sort((a, b) =>
    (a.jujuNum || "").localeCompare(b.jujuNum || "")
  );

  return (
    <div className="result-card">
      <div className="result-card-header">
        <h3>참여 주주 ({items.length.toLocaleString()}명)</h3>
      </div>

      <div className="result-table-wrapper">
        <table className="result-table">
          <thead>
            <tr>
              <th style={{ width: 120 }}>주주번호</th>
              <th>주주명</th>
              <th style={{ width: 160 }}>보유주식</th>
              <th style={{ width: 120 }}>종류</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((p, idx) => (
                <tr key={idx}>
                  <td style={{ textAlign: "center" }}>{p.jujuNum || "-"}</td>
                  <td>{p.jujuName || "-"}</td>
                  <td style={{ textAlign: "right" }}>
                    {(p.stocks ?? 0).toLocaleString()}
                  </td>
                  <td style={{ textAlign: "center" }}>{p.stockType || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  style={{ textAlign: "center", color: "#6b7280" }}
                >
                  데이터가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ParticipantList;
