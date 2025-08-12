// components/MeetingResult/organisms/MeetingResult.tsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../hooks/axiosInstance";
import TabNavigation from "../molecules/TabNavigation";
import SummaryCard from "../molecules/SummaryCard";
import VoteResultSummary, { VoteSummary } from "../molecules/VoteResultSummary";
import VoteParticipationList, {
  Agenda,
  VoteHistory,
} from "../molecules/VoteParticipationList";
import GenerateSummaryAI from "../molecules/GenerateSummaryAI";
import ReportOptionsAI from "../molecules/ReportOptionsAI";
import SpeechLog from "../molecules/SpeechLog";
import "./MeetingResult.css";

const tabs = [
  { label: "투표 결과", value: "result" },
  { label: "참여 내역", value: "participation" },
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

  const [speechLog, setSpeechLog] = useState<any[]>([]);

  useEffect(() => {
    if (!meetingId) return;

    const fetchAll = async () => {
      try {
        // 1) 총회 기본 정보
        // GET /v1/meeting/id/{id}
        const { data: meetingRes } = await axiosInstance.get(
          `/v1/meeting/id/${meetingId}`
        );
        setSummary(meetingRes);

        // 2) (선택) 안건 목록/투표 결과/참여내역 API 나오면 아래 채우기
        // setAgendas([...]);
        // setVoteResult([...]);
        // setParticipationMap({ "agendaId": [...] });

        // 3) 발언 로그 API 확정되면 설정
        // const { data: logRes } = await axiosInstance.get(`/v1/result/speech-log/${meetingId}`);
        // setSpeechLog(logRes);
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
            { label: "총 안건수", value: (agendas?.length ?? "—") as any },
          ]}
        />
        <SummaryCard
          title="참여 현황"
          items={[
            { label: "총 주주수", value: "—" },
            { label: "참여 주주수", value: "—" },
            { label: "참여율", value: "—" },
            { label: "정족수 충족", value: "—" },
          ]}
        />
        <SummaryCard
          title="저장 상태"
          items={[
            { label: "자동 저장", value: "—" },
            { label: "저장 시간", value: "—" },
            { label: "보존 기간", value: "—" },
            { label: "데이터 크기", value: "—" },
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
        <ReportOptionsAI />
      </div>
    </div>
  );
};

export default MeetingResult;
