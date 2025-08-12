// components/MeetingResult/organisms/MeetingResult.tsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../hooks/axiosInstance";
import TabNavigation from "../molecules/TabNavigation";
import SummaryCard from "../molecules/SummaryCard";
import VoteResultSummary, { VoteSummary } from "../molecules/VoteResultSummary";
import ParticipantList, { Participant } from "../molecules/ParticipantList";
import GenerateSummaryAI from "../molecules/GenerateSummaryAI";
import ReportOptionsAI from "../molecules/ReportOptionsAI";
import SpeechLog from "../molecules/SpeechLog";
import "./MeetingResult.css";

const tabs = [
  { label: "투표 결과", value: "result" },
  { label: "참여 주주", value: "participants" },
  { label: "발언 로그", value: "log" },
];

type MeetingSummary = {
  meetingId?: number;
  title?: string;
  datetime?: string;
  status?: string;
  companyName?: string;
  description?: string;
  videoUrl?: string;
};

const MeetingResult: React.FC = () => {
  const { meetingId } = useParams();
  const [activeTab, setActiveTab] = useState<string>("result");

  const [summary, setSummary] = useState<MeetingSummary | null>(null);
  const [voteResult] = useState<VoteSummary[]>([]); // ※ 투표 결과 API 붙일 때 세팅
  const [speechLog, setSpeechLog] = useState<
    { speaker: string; role: string; time: string }[]
  >([]);
  const [participants, setParticipants] = useState<Participant[]>([]);

  const fmtHM = (iso?: string) => {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } catch {
      return "";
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

        // 2) 발언 로그
        // GET /v1/speaking-request/{meetingId}
        const { data: speakRes } = await axiosInstance.get(
          `/v1/speaking-request/${meetingId}`
        );
        const mappedLog = (Array.isArray(speakRes) ? speakRes : []).map(
          (s: any) => ({
            speaker: s.memberName || "-",
            role: "주주",
            time: `${fmtHM(s.approvedAt || s.requestedAt)} ~ ${fmtHM(
              s.finishedAt || s.approvedAt || s.requestedAt
            )}`.trim(),
          })
        );
        setSpeechLog(mappedLog);

        // 3) 참여 주주
        // GET /v1/juju/{meetingId}
        const { data: jujuRes } = await axiosInstance.get(
          `/v1/juju/${meetingId}`
        );
        setParticipants(Array.isArray(jujuRes) ? jujuRes : []);
      } catch (e) {
        console.error(e);
      }
    };

    fetchAll();
  }, [meetingId]);

  return (
    <div className="result-page">
      <div className="meeting-summary-section">
        <SummaryCard
          title="총회 개요"
          items={[
            { label: "총회명", value: summary?.title ?? "-" },
            { label: "개최일시", value: summary?.datetime ?? "-" },
            { label: "상태", value: summary?.status ?? "-" },
            { label: "회사명", value: summary?.companyName ?? "-" },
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
        {activeTab === "participants" && (
          <ParticipantList data={participants} />
        )}
        {activeTab === "log" && <SpeechLog data={speechLog} />}
      </div>

      <div className="ai-report-section">
        <GenerateSummaryAI />
        <ReportOptionsAI />
      </div>
    </div>
  );
};

export default MeetingResult;
