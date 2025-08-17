import React,{useEffect} from "react";
import { useQuorumSSEByMeeting } from "../../../hooks/useQuorumSSE";

const L = (...a: any[]) => console.log("[QUORUM:WIDGET]", ...a);

type Props = { meetingId: number; totalStocks: number };

const AttendanceWidget: React.FC<Props> = ({ meetingId, totalStocks }) => {
    const { status, state } = useQuorumSSEByMeeting(meetingId);
    const attend = state.current ?? 0;
    const ratio = totalStocks > 0 ? Math.round((attend / totalStocks) * 100) : 0;

    useEffect(() => {
        L("props", { meetingId, totalStocks });
    }, [meetingId, totalStocks]);

    useEffect(() => {
        L("state change", { status, current: state.current, ratioComputed: ratio });
    }, [status, state.current, ratio]);
    return (
        <div className="attendance-widget" style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <strong>총회 정족수</strong>
                <span style={{ fontSize: 12, color: "#6b7280" }}>
          {status === "connected" ? "실시간" : status}
        </span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{ratio}%</div>
            <div style={{ fontSize: 12, color: "#374151" }}>
                출석 {attend.toLocaleString()} / 기준 {totalStocks.toLocaleString()} 주
            </div>
        </div>
    );
};

export default AttendanceWidget;
