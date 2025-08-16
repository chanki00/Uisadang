import React, { useEffect, useMemo, useState } from "react";
import "./SpeechLog.css";

export interface SpeechEntry {
  speaker: string;
  role: "주주" | "관리자" | string;
  time: string;    // "HH:mm" or "HH:mm ~ HH:mm"
  status: string;  // "요청" | "승인" | "종료" | "거부" ...
}

interface Props {
  /** 발언 로그 배열. 없으면 더미 표시 */
  data?: SpeechEntry[];
}

/** 상태/시간 분리 포맷용 더미 데이터 */
const dummyData: SpeechEntry[] = [
  { speaker: "김주주", role: "주주", time: "08:53", status: "요청" },
  { speaker: "박주주", role: "주주", time: "04:55 ~ 04:55", status: "종료" },
  { speaker: "이의장", role: "관리자", time: "06:20", status: "승인" },
  { speaker: "Juby", role: "주주", time: "04:56", status: "거부" },
];

const SpeechLog: React.FC<Props> = ({ data }) => {
  const [raw, setRaw] = useState<SpeechEntry[]>([]);

  useEffect(() => {
    setRaw(Array.isArray(data) && data.length > 0 ? data : dummyData);
  }, [data]);

  // (안전장치) 넘어온 데이터에 status 누락 시 time 형태로 추론
  const logs = useMemo<SpeechEntry[]>(() => {
    return (raw || []).map((e) => {
      if (e.status) return e;
      return {
        ...e,
        status: e.time.includes("~") ? "종료" : "요청",
      };
    });
  }, [raw]);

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
              <th>상태</th>
            </tr>
            </thead>
            <tbody>
            {logs.map((entry, idx) => (
                <tr key={idx}>
                  <td>{entry.speaker}</td>
                  <td style={{ textAlign: "center" }}>{entry.role}</td>
                  <td style={{ textAlign: "center", whiteSpace: "pre-line" }}>
                    {entry.time}
                  </td>
                  <td style={{ textAlign: "center" }}>{entry.status}</td>
                </tr>
            ))}
            {logs.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "#6b7280" }}>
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
