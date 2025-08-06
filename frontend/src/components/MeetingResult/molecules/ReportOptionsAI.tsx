// components/GenerateSummaryReport.tsx
import React, { useState } from "react";
import './ReportOptionsAI.css'

const ReportOptionsAI = () => {
  const [includeSpeechLog, setIncludeSpeechLog] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);

    // ✅ 실제 보고서 생성 API 호출 시 사용
    /*
    try {
      const res = await fetch("/api/report/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingId: 123,
          includeSpeechLog: includeSpeechLog,
        }),
      });

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "회의_보고서.pdf";
      a.click();
    } catch (err) {
      console.error("보고서 생성 실패", err);
    }
    */

    // ✅ 더미 동작
    setTimeout(() => {
      alert(`📄 보고서 생성 완료!\n(발언 로그 포함 여부: ${includeSpeechLog})`);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="report-options-box">
      <h3>보고서 생성 옵션</h3>
      <div className="checkbox-list">
        <label><input type="checkbox" checked readOnly /> 투표 결과 상세</label>
        <label><input type="checkbox" checked readOnly /> 참여 현황 차트</label>
        <label><input type="checkbox" checked readOnly /> AI 요약 텍스트</label>
        <label>
          <input
            type="checkbox"
            checked={includeSpeechLog}
            onChange={(e) => setIncludeSpeechLog(e.target.checked)}
          />
          발언 로그 포함
        </label>
      </div>
      <button
        className="generate-report-btn"
        onClick={handleGenerateReport}
        disabled={loading}
      >
        {loading ? "⏳ 생성 중..." : "📄 맞춤 보고서 생성"}
      </button>
    </div>
  );
};

export default ReportOptionsAI;
