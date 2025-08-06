// components/SpeechLog.tsx
import React, { useEffect, useState } from "react";
import "./SpeechLog.css";

interface SpeechEntry {
  speaker: string;
  role: "주주" | "관리자";
  time: string;
}

const dummyData: SpeechEntry[] = [
  { speaker: "김주주", role: "주주", time: "14:02 ~ 14:05" },
  { speaker: "이의장", role: "관리자", time: "14:05 ~ 14:10" },
  { speaker: "박주주", role: "주주", time: "14:12 ~ 14:13" },
];

const SpeechLog = () => {
  const [logs, setLogs] = useState<SpeechEntry[]>([]);

  useEffect(() => {
    // ✅ 실제 백엔드에서 가져오는 경우
    /*
    fetch("/api/speech-log")
      .then((res) => res.json())
      .then((data) => setLogs(data));
    */
    setLogs(dummyData);
  }, []);

  return (
    <div className="speech-log">
      <h2>발언 로그</h2>
      <table className="speech-table">
        <thead>
          <tr>
            <th>발언자</th>
            <th>발언자 유형</th>
            <th>발언 시각</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((entry, idx) => (
            <tr key={idx}>
              <td>{entry.speaker}</td>
              <td>{entry.role}</td>
              <td>{entry.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SpeechLog;
