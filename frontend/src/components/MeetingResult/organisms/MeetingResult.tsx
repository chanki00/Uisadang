import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../hooks/axiosInstance";
import dayjs from "dayjs"; // ✅ 시간 포맷용
import TabNavigation from "../molecules/TabNavigation";
import SummaryCard from "../molecules/SummaryCard";
import VoteResultSummary, { VoteSummary } from "../molecules/VoteResultSummary";
import VoteParticipationList, {
    Agenda,
    VoteHistory,
} from "../molecules/VoteParticipationList";
import GenerateSummaryAI from "../molecules/GenerateSummaryAI";
import ReportOptionsAI from "../molecules/ReportOptionsAI";
import SpeechLog, { type SpeechEntry } from "../molecules/SpeechLog"; // ✅ 타입 임포트
import "./MeetingResult.css";

// ✅ API 레이어에서 추가한 함수/타입 임포트
import {
    getSpeakingRequests,
    type SpeakingRequestDto,
} from "../../../api/meetingResult";

const tabs = [
    { label: "투표 결과", value: "result" },
    { label: "투표 내역", value: "participation" },
    { label: "발언 로그", value: "log" },
];

type MeetingDetail = {
    id: number;
    title: string;
    datetime: string;
    status: string; // upcoming | ongoing | ended
    companyName?: string;
    description?: string;
    videoUrl?: string;
};
const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

const MeetingResult = () => {
    const { meetingId } = useParams<{ meetingId: string }>();
    const [activeTab, setActiveTab] = useState("result");

    const [summary, setSummary] = useState<MeetingDetail | null>(null);

    // 전달용 데이터(아직 API 미정 → undefined면 컴포넌트에서 더미 사용)
    const [voteResult, setVoteResult] = useState<VoteSummary[] | undefined>(
        undefined
    );
    const [agendas, setAgendas] = useState<Agenda[] | undefined>(undefined);
    const [participationMap, setParticipationMap] = useState<
        Record<string, VoteHistory[]> | undefined
    >(undefined);

    // ✅ SpeechLog가 기대하는 형태로 타입 지정
    const [speechLog, setSpeechLog] = useState<SpeechEntry[]>([]);

    const handleDownload = async () => {
        try {
            const storedFileName = `recordings/${meetingId}.mp4`;
            const url = `${BASE_URL}/v1/file/download?storedFileName=${encodeURIComponent(
                storedFileName
            )}`;

            // 파일 스트림을 blob으로 받기
            const res = await axios.get(url, {
                responseType: "blob",
                withCredentials: true, // 쿠키 인증 사용하는 경우 필수
            });

            // blob → 임시 URL → 다운로드 트리거
            const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
            let filename = `recordings/${meetingId}.mp4`;
            const a = document.createElement("a");
            a.href = blobUrl;
            a.download = filename;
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
                const { data: meetingRes } = await axiosInstance.get(
                    `/v1/meeting/id/${meetingId}`
                );
                setSummary(meetingRes);

                // 2) 발언 로그 조회 + 포맷팅
                // GET /v1/speaking-request/{meetingId}
                const speakingRes: SpeakingRequestDto[] = await getSpeakingRequests(
                    Number(meetingId)
                );

                // ✅ speakingRes → SpeechEntry[] (시간/상태 분리)
                const fmt = (ts: string | null | undefined) =>
                    ts ? dayjs(ts).format("HH:mm") : "—";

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
                        // 기타/대기
                        time = fmt(r.requestedAt);
                        status = "요청";
                    }

                    return {
                        speaker: r.memberName || `회원#${r.memberId}`,
                        role: "주주", // 스펙상 역할 필드는 없으므로 기본값
                        time,
                        status,
                    };
                });

                setSpeechLog(logs);

                // 3) (선택) 안건/투표/참여 API 나오면 여기서 setAgendas / setVoteResult / setParticipationMap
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
                        { label: "총 안건수", value: (agendas?.length ?? "-") as any },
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
                <TabNavigation
                    tabs={tabs}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />
                {activeTab === "result" && <VoteResultSummary data={voteResult} />}
                {activeTab === "participation" && (
                    <VoteParticipationList
                        agendas={agendas}
                        itemsByAgenda={participationMap}
                    />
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
