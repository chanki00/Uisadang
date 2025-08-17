import React from "react";
import "./SpeechLog.css";

/** MeetingResult에서 타입 임포트를 하므로 export 필수 */
export interface SpeechEntry {
    speaker: string;
    role: string;
    time: string;
    status: string; // "요청" | "승인" | "종료" | "거부" ...
}

/** MeetingResult에서 <SpeechLog data={...}/> 로 쓰고 있으므로 prop 이름을 data 로 유지 */
interface SpeechLogProps {
    data?: SpeechEntry[];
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

/** CSV 다운로드 (BOM 포함: 엑셀 한글 깨짐 방지) */
const exportCSV = (entries: SpeechEntry[]) => {
    const header = ["발언자", "역할", "시간", "상태"];
    const rows = entries.map((e) => [e.speaker, e.role, e.time, e.status]);

    const escape = (v: string) => {
        if (v == null) return "";
        const s = String(v).replace(/"/g, '""');
        return /[",\n]/.test(s) ? `"${s}"` : s;
    };

    const csv = [header, ...rows].map((r) => r.map(escape).join(",")).join("\r\n");
    const bom = "\uFEFF";
    const blob = new Blob([bom + csv], {type: "text/csv;charset=utf-8"});
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "speech_log.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

/** 인쇄(브라우저에서 PDF 저장 가능) */
const printPDF = (entries: SpeechEntry[]) => {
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

    const rows = entries.map(
        (e) => `
      <tr>
        <td>${e.speaker}</td>
        <td>${e.role}</td>
        <td>${e.time}</td>
        <td><span class="${statusBadgeClass(e.status)}">${e.status}</span></td>
      </tr>`
    ).join("");

    const html = `
    <html>
      <head>${styles}<meta charset="utf-8" /></head>
      <body>
        <h1>발언 로그</h1>
        <table>
          <thead>
            <tr><th>발언자</th><th>역할</th><th>시간</th><th>상태</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <script>
          window.onload = () => {
            window.print();
            setTimeout(() => window.close(), 100);
          };
        </script>
      </body>
    </html>
  `;

    const win = window.open("", "_blank", "width=1024,height=768");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
};

const SpeechLog: React.FC<SpeechLogProps> = ({data = []}) => {
    return (
        <div className="speech-log">
            <div className="speech-log-header">
                <h2>발언 로그</h2>
                <div className="speech-log-actions">
                    <button onClick={() => exportCSV(data)}>CSV 다운로드</button>
                    <button onClick={() => printPDF(data)}>PDF 저장</button>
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
                {data.map((e, idx) => (
                    <tr key={idx}>
                        <td>{e.speaker}</td>
                        <td>{e.role}</td>
                        <td>{e.time}</td>
                        <td><span className={statusBadgeClass(e.status)}>{e.status}</span></td>
                    </tr>
                ))}
                {data.length === 0 && (
                    <tr>
                        <td colSpan={4} style={{textAlign: "center", color: "#6b7280"}}>데이터가 없습니다.</td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
};

export default SpeechLog;
