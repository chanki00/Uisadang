import React, { useState, useEffect } from "react";
import TabNavigation from "../molecules/TabNavigation";
import SummaryCard from '../molecules/SummaryCard';
import VoteResultSummary from "../molecules/VoteResultSummary";
import VoteParticipationList from "../molecules/VoteParticipationList";
import GenerateSummaryAI from "../molecules/GenerateSummaryAI";
import ReportOptionsAI from "../molecules/ReportOptionsAI";
import SpeechLog from "../molecules/SpeechLog";
import './MeetingResult.css';

const tabs = [
  { label: "투표 결과", value: "result" },
  { label: "참여 내역", value: "participation" },
  { label: "발언 로그", value: "log" },
];


const MeetingResult = () => {
    const [activeTab, setActiveTab] = useState("result");
    
    return (
        <div className="result-page">
            <div className="meeting-summary-section">
                <SummaryCard
                title="총회 개요"
                items={[
                    { label: '총회명', value: '2025년 정기주주총회' },
                    { label: '개최일시', value: '2025.03.15 14:00' },
                    { label: '종료시간', value: '2025.03.15 16:30' },
                    { label: '총 안건수', value: '5건' },
                ]}
                />
                <SummaryCard
                    title="참여 현황"
                    items={[
                    { label: '총 주주수', value: '1,250명' },
                    { label: '참여 주주수', value: '987명' },
                    { label: '참여율', value: '78.96%' },
                    { label: '정족수 충족', value: '충족' },
                    ]}
                />

                <SummaryCard
                    title="저장 상태"
                    items={[
                    { label: '자동 저장', value: '완료' },
                    { label: '저장 시간', value: '16:31:24' },
                    { label: '보존 기간', value: '1년 (2026.03.15까지)' },
                    { label: '데이터 크기', value: '2.4MB' },
                    ]}
                />
            </div>
            <div className="resultsave-section">
                <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
                {activeTab === "result" && <VoteResultSummary />}
                {activeTab === "participation" && <VoteParticipationList />}
                {activeTab === "log" && <SpeechLog />}
            </div>

            <div className="ai-report-section">
                <GenerateSummaryAI />
                <ReportOptionsAI /> {/* 보고서 생성 옵션 영역 */}
            </div>
        </div>
    );
}

export default MeetingResult;