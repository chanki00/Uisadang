// components/MeetingResult/molecules/GenerateSummaryAI.tsx
import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import "./GenerateSummaryAI.css";
import "dayjs/locale/ko";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.locale("ko");
dayjs.extend(relativeTime);

const initial = `2025년 정기주주총회가 성공적으로 완료되었습니다. 총 5건의 안건이 상정되었으며, 모든 안건이 원안대로 가결되었습니다.
주주 참여율은 78.96%로 정족수를 충족하였으며, 평균 찬성률은 89.8%를 기록했습니다.
특히 감사 선임 안건(제3호)에서 93.5%의 높은 찬성률을 보였습니다.
총회 진행 중 발언 요청은 12건이 있었으며, 모든 발언이 원활하게 진행되었습니다.`;

const GenerateSummaryAI = () => {
    const [summary, setSummary] = useState<string>(initial);
    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<string | null>(null);

    const handleRegenerate = async () => {
        setLoading(true);

        // ✅ 실제 API 연동 시 다음 코드 사용
        /*
        try {
          const res = await fetch("/api/ai-summary", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ meetingId: 123 }),
          });

          const data = await res.json();
          setSummary(data.summary);
        } catch (err) {
          console.error("AI 요약 실패", err);
          setSummary("AI 요약 생성에 실패했습니다.");
        }
        */

        // ✅ 더미 텍스트 (디자인용)
        setTimeout(() => {
            setSummary("✅ 새로운 요약이 여기에 표시됩니다. (더미)");
            setLastUpdated(new Date().toISOString());
            setLoading(false);
        }, 1200);
    };

    const metaText = useMemo(() => {
        const when = lastUpdated ? dayjs(lastUpdated).fromNow() : "초안";
        const len = summary.length;
        return `${when} · ${len}자`;
    }, [lastUpdated, summary]);

    const ctaLabel = lastUpdated || summary ? "AI 보고서 재생성" : "AI 보고서 생성";

    return (
        <section className="ai-summary-card">
            <header className="ai-summary-header">
                <div className="ai-summary-title">
                    <h3>AI 요약 보고서</h3>
                </div>

                <button className="btn primary" onClick={handleRegenerate} disabled={loading}>
                    {loading ? "⏳ 생성 중..." : ctaLabel}
                </button>
            </header>

            <div className="ai-summary-body">
                <div className="ai-summary-content">
                    {summary.split("\n").map((line, i) => (
                        <p key={i}>{line.trim()}</p>
                    ))}
                </div>
            </div>
            <span className="ai-summary-meta">{metaText}</span>
        </section>
    );
};

export default GenerateSummaryAI;
