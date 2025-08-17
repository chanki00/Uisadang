// components/MeetingResult/organisms/MeetingResult.tsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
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
    // { label: "투표 내역", value: "participation" },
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
    totalStocks?: number;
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

      /* ⬇⬇⬇ [추가] 참여/정족수 표시용 상태 */
    type ParticipantStatus = {
        totalParticipantCount: number;
        authenticatedParticipantCount: number;
        unauthenticatedParticipantCount: number;
    };
    const [shareholderTotal, setShareholderTotal] = useState<number | null>(null); // 총 주주수
    const [pStatus, setPStatus] = useState<ParticipantStatus>({
        totalParticipantCount: 0,
        authenticatedParticipantCount: 0,
        unauthenticatedParticipantCount: 0,
    }); // 참여 주주(인증 기준)
    const [quorumPct, setQuorumPct] = useState<number | null>(null);

    /* ⬇⬇⬇ [추가] roomName 계산(관리자 화면과 동일 규칙: `제목_id`) */
    const computedRoomName = useMemo(() => {
        const title = (summary?.title ?? "").trim();
        const idStr = String(meetingId ?? "").trim();
        if (!title || !idStr) return "";
        return `${title}_${idStr}`;
    }, [summary?.title, meetingId]);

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
                /* ⬇⬇⬇ [추가] 총 주주수: /v1/meeting/juju/all/{meetingId} */
                try {
                    const { data: jujuList } = await axiosInstance.get<any[]>(`/v1/meeting/juju/all/${meetingId}`);
                    setShareholderTotal(Array.isArray(jujuList) ? jujuList.length : 0);
                } catch {
                setShareholderTotal(null);
                }

                /* ⬇⬇⬇ [추가] 참여 주주수: /v1/participant-status (roomName 필요) */
                try {
                    if (computedRoomName) {
                        const { data } = await axiosInstance.post<ParticipantStatus>(`/v1/participant-status`, {
                        roomName: computedRoomName,
                        });
                        setPStatus({
                        totalParticipantCount: Number(data?.totalParticipantCount ?? 0),
                        authenticatedParticipantCount: Number(data?.authenticatedParticipantCount ?? 0),
                        unauthenticatedParticipantCount: Number(data?.unauthenticatedParticipantCount ?? 0),
                        });
                    }
                } catch {
                // 무시
                }
                /* ⬇⬇⬇ [추가] 정족수 퍼센트: /v1/quorum/state/meeting/{meetingId} */
                try {
                const { data: quorumState } = await axiosInstance.get<any>(`/v1/quorum/state/meeting/${meetingId}`);
                // 예상 구조: { result: { attendStocks: number, ... }, ... }
                const attend = Number(quorumState?.result?.attendStocks ?? 0);
                const total = Number(meetingRes?.totalStocks ?? 0);
                if (total > 0) {
                    setQuorumPct(Math.round((attend / total) * 100));
                } else {
                    setQuorumPct(null);
                }
                } catch {
                setQuorumPct(null);
                }
            } catch (e) {
                console.error(e);
            }
        };

        fetchAll();
    }, [meetingId, computedRoomName]);

    const participationRateStr = useMemo(() => {
        if (shareholderTotal && shareholderTotal > 0) {
        const rate = (pStatus.authenticatedParticipantCount / shareholderTotal) * 100;
        return `${rate.toFixed(1)}%`;
        }
        return "-";
    }, [pStatus.authenticatedParticipantCount, shareholderTotal]);

    const quorumSatisfiedStr = useMemo(() => {
        if (quorumPct == null) return "-";
        const REQUIRED = 25; // TODO: 필요 시 25/33/과반 등 서비스 룰에 맞게 수정
        return quorumPct >= REQUIRED ? `충족 (${quorumPct}%)` : `미충족 (${quorumPct}%)`;
    }, [quorumPct]);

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
                        { label: "총 주주수", value: shareholderTotal != null ? String(shareholderTotal) : "-" },
                        { label: "참여 주주수", value: String(pStatus.authenticatedParticipantCount) },
                        { label: "참여율", value: participationRateStr },
                        { label: "정족수 충족", value: quorumSatisfiedStr },
                    ]}
                />
            </div>

            <div className="resultsave-section">
                <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
                {activeTab === "result" && <VoteResultSummary data={voteResult} />}
                {/* {activeTab === "participation" && (
                    <VoteParticipationList agendas={agendas} itemsByAgenda={participationMap} />
                )} */}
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
