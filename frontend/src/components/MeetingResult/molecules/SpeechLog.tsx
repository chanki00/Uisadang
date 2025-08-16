import React, {useEffect, useMemo, useState} from "react";
import "./SpeechLog.css";

export interface SpeechEntry {
    speaker: string;
    role: "주주" | "관리자" | string;
    time: string;    // "HH:mm" or "HH:mm ~ HH:mm"
    status: string;  // "요청" | "승인" | "종료" | "거부" ...
}

interface Props {
    /** 발언 로그 배열 */
    data?: SpeechEntry[];
}

const SpeechLog: React.FC<Props> = ({data}) => {
    const [raw, setRaw] = useState<SpeechEntry[]>([]);

    useEffect(() => {
        setRaw(Array.isArray(data) ? data : []);
    }, [data]);

    // status 누락 시 time 형태로 추론
    const logs = useMemo<SpeechEntry[]>(() => {
        return (raw || []).map((e) => {
            if (e.status) return e;
            return {
                ...e,
                status: e.time.includes("~") ? "종료" : "요청",
            };
        });
    }, [raw]);

    // 상태에 따라 CSS 클래스 분리
    const statusClass = (status: string) => {
        switch (status) {
            case "승인":
                return "status-approved";
            case "거부":
                return "status-rejected";
            case "종료":
                return "status-ended";
            case "요청":
                return "status-pending";
            default:
                return "";
        }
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
                            <td className={statusClass(entry.status)}>{entry.status}</td>
                        </tr>
                    ))}
                    {logs.length === 0 && (
                        <tr>
                            <td colSpan={4} className="empty-row">
                                데이터가 없습니다.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
            <div className="speech-header-row">
                <div className="button-group">
                    <button className="download-btn">Excel</button>
                    <button className="download-btn">PDF</button>
                </div>
            </div>

        </div>
    );
};

export default SpeechLog;
