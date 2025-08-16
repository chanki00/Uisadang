import React from "react";
import "../../styles/SpeechLog.css";

interface SpeechLogEntry {
    speaker: string;
    role: string;
    time: string;
    status: string;
}

interface SpeechLogProps {
    entries: SpeechLogEntry[];
}

/** 상태 배지 클래스 */
const statusBadgeClass = (status: string) => {
    switch (status) {
        case "승인":
            return "speech-badge speech-badge--approved";
        case "거부":
            return "speech-badge speech-badge--rejected";
        case "종료":
            return "speech-badge speech-badge--ended";
        case "요청":
        default:
            return "speech-badge speech-badge--pending";
    }
};

/** CSV 다운로드 */
const exportCSV = (entries: SpeechLogEntry[]) => {
    const header = ["발언자", "역할", "시간", "상태"];
    const rows = entries.map((e) => [e.speaker, e.role, e.time, e.status]);

    const csvContent =
        [header, ...rows].map((row) => row.map((v) => `"${v}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "speech_log.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

/** PDF 출력 (브라우저 프린트 → PDF 저장) */
const printPDF = (entries: SpeechLogEntry[]) => {
    const styles = `
    <style>
      body { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Apple SD Gothic Neo,"Noto Sans KR","Malgun Gothic","맑은 고딕",sans-serif; margin:24px; color:#0f172a; }
      h1 { font-size:18px; margin:0 0 12px; }
      table { width:100%; border-collapse:collapse; font-size:12px; }
      thead th { text-align:center; font-weight:700; border-bottom:1px solid #ddd; padding:8px; background:#f5f7fb; }
      tbody td { border-bottom:1px solid #eee; padding:8px; text-align:center; }

      .speech-badge { display:inline-flex; align-items:center; padding:2px 10px; border-radius:9999px; font-weight:700; font-size:12px; border:1px solid transparent; }
      .speech-badge--approved { color:#16a34a; background:#ecfdf5; border-color:#86efac; }
      .speech-badge--rejected { color:#dc2626; background:#fef2f2; border-color:#fca5a5; }
      .speech-badge--ended    { color:#334155; background:#f1f5f9; border-color:#cbd5e1; }
      .speech-badge--pending  { color:#2563eb; background:#eff6ff; border-color:#93c5fd; }

      @page { size:A4; margin:16mm; }
    </style>
  `;

    const tableRows = entries
        .map(
            (e) => `
      <tr>
        <td>${e.speaker}</td>
        <td>${e.role}</td>
        <td>${e.time}</td>
        <td><span class="${statusBadgeClass(e.status)}">${e.status}</span></td>
      </tr>`
        )
        .join("");

    const html = `
    <html>
      <head>${styles}</head>
      <body>
        <h1>발언 로그</h1>
        <table>
          <thead>
            <tr><th>발언자</th><th>역할</th><th>시간</th><th>상태</th></tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
    </html>
  `;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.focus();
    printWindow.print();
};

const SpeechLog: React.FC<SpeechLogProps> = ({ entries }) => {
    return (
        <div className="speech-log">
            <div className="speech-log-header">
                <h2>발언 로그</h2>
                <div className="speech-log-actions">
                    <button onClick={() => exportCSV(entries)}>CSV 다운로드</button>
                    <button onClick={() => printPDF(entries)}>PDF 저장</button>
                </div>
            </div>

            <table className="speech-log-table">
                <thead>
                <tr>
                    <th>발언자</th>
                    <th>역할</th>
                    <th>시간</th>
                    <th>상태</th>
                </tr>
                </thead>
                <tbody>
                {entries.map((e, idx) => (
                    <tr key={idx}>
                        <td>{e.speaker}</td>
                        <td>{e.role}</td>
                        <td>{e.time}</td>
                        <td>
                            <span className={statusBadgeClass(e.status)}>{e.status}</span>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default SpeechLog;
