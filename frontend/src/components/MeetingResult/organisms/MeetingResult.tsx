// components/MeetingResult/organisms/MeetingResult.tsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../hooks/axiosInstance";
import dayjs from "dayjs";
import TabNavigation from "../molecules/TabNavigation";
import SummaryCard from "../molecules/SummaryCard";
import VoteResultSummary, { VoteSummary } from "../molecules/VoteResultSummary";
import VoteParticipationList, { type Agenda, type VoteHistory } from "../molecules/VoteParticipationList";
import GenerateSummaryAI from "../molecules/GenerateSummaryAI";
import ReportOptionsAI from "../molecules/ReportOptionsAI";
import SpeechLog, { type SpeechEntry } from "../molecules/SpeechLog";
import "./MeetingResult.css";

import { getSpeakingRequests, type SpeakingRequestDto } from "../../../api/meetingResult";

const tabs = [
    { label: "투표 결과", value: "result" },
    { label: "투표 내역", value: "participation" },
    { label: "발언 로그", value: "log" },
];

type MeetingDetail = {
    id: number;
    title: string;
    datetime: string;
    status: string;
    companyName?: string;
    description?: string;
    videoUrl?: string;
};

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

const MeetingResult = () => {
    const { meetingId } = useParams<{ meetingId: string }>();
    const [activeTab, setActiveTab] = useState("result");

    const [summary, setSummary] = useState<MeetingDetail | null>(null);

    // 아직 미정인 데이터는 undefined 유지
    const [voteResult, setVoteResult] = useState<VoteSummary[] | undefined>(undefined);
    const [agendas, setAgendas] = useState<Agenda[] | undefined>(undefined);
    const [participationMap, setParticipationMap] = useState<Record<string, VoteHistory[]> | undefined>(undefined);

    // 총 안건수만 별도 관리(타입 충돌 방지)
    const [agendaCount, setAgendaCount] = useState<number | undefined>(undefined);

    // 발언 로그
    const [speechLog, setSpeechLog] = useState<SpeechEntry[]>([]);

    const handleDownload = async () => {
        try {
            const storedFileName = `recordings/${meetingId}.mp4`;
            const url = `${BASE_URL}/v1/file/download?storedFileName=${encodeURIComponent(storedFileName)}`;

            const res = await axios.get(url, {
                responseType: "blob",
                withCredentials: true,
            });

            const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement("a");
            a.href = blobUrl;
            a.download = `recordings/${meetingId}.mp4`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(blobUrl);
        } catch (e) {
            console.error("다운로드 실패:", e);
            alert("파일 다운로드 중 오류가 발생했습니다.");
        }
    };

    useEffect(() => {
        if (!meetingId) return;

        const fetchAll = async () => {
            try {
                // 1) 총회 기본 정보
                const { data: meetingRes } = await axiosInstance.get<MeetingDetail>(`/v1/meeting/id/${meetingId}`);
                setSummary(meetingRes);

                // 1-1) 안건 목록 개수만 조회 (Response 예: [{id,...}, ...])
                const { data: agendaRes } = await axiosInstance.get<Array<unknown>>(`/v1/agenda/meeting/${meetingId}`);
                setAgendaCount(Array.isArray(agendaRes) ? agendaRes.length : 0);

                // 2) 발언 로그 조회 + 포맷
                const speakingRes: SpeakingRequestDto[] = await getSpeakingRequests(Number(meetingId));
                const fmt = (ts: string | null | undefined) => (ts ? dayjs(ts).format("HH:mm") : "—");

                const logs: SpeechEntry[] = (speakingRes || []).map((r) => {
                    let time = "";
                    let status = r.status ?? "요청";

                    if (r.status === "거부") {
                        time = fmt(r.requestedAt);
                    } else if (r.status === "승인") {
                        time = fmt(r.approvedAt);
                    } else if (r.status === "종료") {
                        time = `${fmt(r.approvedAt)} ~ ${fmt(r.finishedAt)}`;
                    } else {
                        time = fmt(r.requestedAt);
                        status = "요청";
                    }

                    return {
                        speaker: r.memberName || `회원#${r.memberId}`,
                        role: "주주",
                        time,
                        status,
                    };
                });

                setSpeechLog(logs);
            } catch (e) {
                console.error(e);
            }
        };

        fetchAll();
    }, [meetingId]);

    return (
        <div className="result-page">
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">총회 결과</h1>
                    <p className="page-description">해당 총회의 결과를 확인할 수 있습니다</p>
                </div>
                <div className="page-header-right">
                    <button className="btn primary">보고서 생성</button>
                    <button className="download-btn" onClick={handleDownload}>
                        영상 다운로드
                    </button>
                </div>
            </div>

            <div className="meeting-summary-section">
                <SummaryCard
                    title="총회 개요"
                    items={[
                        { label: "총회명", value: summary?.title ?? "-" },
                        { label: "개최일시", value: summary?.datetime ?? "-" },
                        { label: "상태", value: summary?.status ?? "-" },
                        // 문자열로 넘겨 타입 경고 방지
                        { label: "총 안건수", value: agendaCount != null ? String(agendaCount) : "-" },
                    ]}
                />
                <SummaryCard
                    title="참여 현황"
                    items={[
                        { label: "총 주주수", value: "-" },
                        { label: "참여 주주수", value: "-" },
                        { label: "참여율", value: "-" },
                        { label: "정족수 충족", value: "-" },
                    ]}
                />
            </div>

            <div className="resultsave-section">
                <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
                {activeTab === "result" && <VoteResultSummary data={voteResult} />}
                {activeTab === "participation" && (
                    <VoteParticipationList agendas={agendas} itemsByAgenda={participationMap} />
                )}
                {activeTab === "log" && <SpeechLog data={speechLog} />}
            </div>

            <div className="ai-report-section">
                <GenerateSummaryAI />
                {/* <ReportOptionsAI /> */}
            </div>
        </div>
    );
};

export default MeetingResult;
