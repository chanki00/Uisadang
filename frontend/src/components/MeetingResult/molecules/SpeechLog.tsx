import React, { useEffect, useState } from "react";
import "./SpeechLog.css";

export interface SpeechEntry {
  speaker: string;
  role: "주주" | "관리자" | string;
  time: string; // "HH:mm ~ HH:mm"
}

interface Props {
  /** 발언 로그 배열. 없으면 더미 표시 */
  data?: SpeechEntry[];
}

const dummyData: SpeechEntry[] = [
  { speaker: "김주주", role: "주주", time: "14:02 ~ 14:05" },
  { speaker: "이의장", role: "관리자", time: "14:05 ~ 14:10" },
  { speaker: "박주주", role: "주주", time: "14:12 ~ 14:13" },
];

const SpeechLog: React.FC<Props> = ({ data }) => {
  const [logs, setLogs] = useState<SpeechEntry[]>([]);

  useEffect(() => {
    setLogs(Array.isArray(data) && data.length > 0 ? data : dummyData);
  }, [data]);

  return (
    <div className="speech-log">
      <div className="speech-header-row">
        <h4>발언 로그</h4>
        <div className="button-group">
          <button className="download-btn">⇩ Excel</button>
          <button className="download-btn">📄 PDF</button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="speech-table">
          <thead>
            <tr>
              <th>발언자</th>
              <th>역할</th>
              <th>시간</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((entry, idx) => (
              <tr key={idx}>
                <td>{entry.speaker}</td>
                <td style={{ textAlign: "center" }}>{entry.role}</td>
                <td style={{ textAlign: "center" }}>{entry.time}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={3} style={{ textAlign: "center", color: "#6b7280" }}>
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

export default SpeechLog;
