// components/MeetingResult/molecules/SpeechLog.tsx
import React, { useEffect, useMemo, useState } from "react";
import "./SpeechLog.css";

export interface SpeechEntry {
    speaker: string;
    role: "주주" | "관리자" | string;
    time: string;
    status: string; // "요청" | "승인" | "종료" | "거부" ...
}

interface Props {
    data?: SpeechEntry[];
}

const SpeechLog: React.FC<Props> = ({ data }) => {
    const [raw, setRaw] = useState<SpeechEntry[]>([]);

    useEffect(() => {
        setRaw(Array.isArray(data) ? data : []);
    }, [data]);

    const logs = useMemo<SpeechEntry[]>(() => {
        return (raw || []).map((e) =>
            e.status ? e : { ...e, status: e.time.includes("~") ? "종료" : "요청" }
        );
    }, [raw]);

    // 배지 클래스
    const statusBadgeClass = (status: string) => {
        switch (status) {
            case "승인":
                return "badge badge--approved";
            case "거부":
                return "badge badge--rejected";
            case "종료":
                return "badge badge--ended";
            case "요청":
            default:
                return "badge badge--pending";
        }
    };

    // CSV
    const downloadBlob = (content: BlobPart, filename: string, mime = "text/plain;charset=utf-8") => {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const handleExportCSV = () => {
        const headers = ["발언자", "역할", "시간", "상태"];
        const rows = logs.map((r) => [r.speaker, r.role, r.time, r.status]);
        const escape = (v: string) => {
            if (v == null) return "";
            const s = String(v).replace(/"/g, '""');
            return /[",\n]/.test(s) ? `"${s}"` : s;
        };
        const csvLines = [headers, ...rows].map((line) => line.map(escape).join(",")).join("\r\n");
        const bom = "\uFEFF";
        const ts = new Date();
        const stamp = `${ts.getFullYear()}${String(ts.getMonth() + 1).padStart(2, "0")}${String(
            ts.getDate()
        ).padStart(2, "0")}-${String(ts.getHours()).padStart(2, "0")}${String(ts.getMinutes()).padStart(
            2,
            "0"
        )}${String(ts.getSeconds()).padStart(2, "0")}`;
        downloadBlob(bom + csvLines, `speech-log-${stamp}.csv`, "text/csv;charset=utf-8");
    };

    // 인쇄(브라우저에서 PDF 저장 가능)
    const handlePrint = () => {
        const styles = `
      <style>
        body { font-family: -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Apple SD Gothic Neo,"Noto Sans KR","Malgun Gothic","맑은 고딕",sans-serif; margin:24px; color:#0f172a; }
        h1 { font-size:18px; margin:0 0 12px; }
        table { width:100%; border-collapse:collapse; font-size:12px; }
        thead th { text-align:center; font-weight:700; border-bottom:1px solid #ddd; padding:8px; background:#f5f7fb; }
        tbody td { border-bottom:1px solid #eee; padding:8px; text-align:center; }
        .badge { display:inline-flex; align-items:center; padding:2px 10px; border-radius:9999px; font-weight:700; font-size:12px; border:1px solid transparent; }
        .badge--approved { color:#16a34a; background:#ecfdf5; border-color:#86efac; }
        .badge--rejected { color:#dc2626; background:#fef2f2; border-color:#fca5a5; }
        .badge--ended    { color:#334155; background:#f1f5f9; border-color:#cbd5e1; }
        .badge--pending  { color:#2563eb; background:#eff6ff; border-color:#93c5fd; }
        @page { size:A4; margin:16mm; }
      </style>
    `;
        const head = `<tr><th>발언자</th><th>역할</th><th>시간</th><th>상태</th></tr>`;
        const body = logs
            .map(
                (r) => `
        <tr>
          <td>${r.speaker}</td>
          <td>${r.role}</td>
          <td>${r.time}</td>
          <td><span class="${statusBadgeClass(r.status)}">${r.status}</span></td>
        </tr>`
            )
            .join("");
        const html = `
      <html>
        <head><meta charSet="utf-8" /><title>발언 로그</title>${styles}</head>
        <body>
          <h1>발언 로그</h1>
          <table><thead>${head}</thead><tbody>${body}</tbody></table>
          <script>window.onload=()=>{window.print();setTimeout(()=>window.close(),100);}</script>
        </body>
      </html>`;
        const win = window.open("", "_blank", "width=1024,height=768");
        if (!win) return;
        win.document.open();
        win.document.write(html);
        win.document.close();
    };

    return (
        <div className="speech-log">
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
                            <td>{entry.role}</td>
                            <td>{entry.time}</td>
                            <td>
                                <span className={statusBadgeClass(entry.status)}>{entry.status}</span>
                            </td>
                        </tr>
                    ))}
                    {logs.length === 0 && (
                        <tr>
                            <td colSpan={4} className="empty-row">데이터가 없습니다.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <div className="speech-header-row">
                <div className="button-group">
                    <button className="download-btn" onClick={handleExportCSV}>CSV</button>
                    <button className="download-btn" onClick={handlePrint}>PDF 저장</button>
                </div>
            </div>
        </div>
    );
};

export default SpeechLog;
