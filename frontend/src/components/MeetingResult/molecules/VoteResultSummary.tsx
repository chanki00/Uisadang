import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../hooks/axiosInstance";
import "./VoteResultSummary.css";

export type Percent = string | number;

export interface VoteSummary {
  agendaTitle: string;
  agree: number;
  disagree: number;
  abstain: number;
  agreeRate?: Percent;
  disagreeRate?: Percent;
  abstainRate?: Percent;
  result: string; // "가결" | "부결"
  resolutionType?: string; // "보통결의" | "특별결의"
  decisionQuorumText?: string; // 예: "70.0% (충족)"
}

interface Props {
  data?: VoteSummary[];
}

const fmtNum = (n: number | undefined) =>
  typeof n === "number" ? n.toLocaleString() : "-";

const fmtPct = (v?: number | null) =>
  v == null || Number.isNaN(v) ? "-" : `${v.toFixed(1)}%`;

/* =========================
   [추가] CSV/PDF 유틸 함수
   (SpeechLog의 구현을 표 구조에 맞게 변형)
   ========================= */
const exportVoteCSV = (rows: VoteSummary[]) => {
  const header = ["안건", "찬성", "반대", "기권", "의결정족수", "결과"];
  const cells = (r: VoteSummary) => [
    r.agendaTitle,
    `${r.agree}${r.agreeRate != null ? ` (${typeof r.agreeRate === "string" ? r.agreeRate : fmtPct((r.agreeRate as number) * 100)})` : ""}`,
    `${r.disagree}${r.disagreeRate != null ? ` (${typeof r.disagreeRate === "string" ? r.disagreeRate : fmtPct((r.disagreeRate as number) * 100)})` : ""}`,
    `${r.abstain}${r.abstainRate != null ? ` (${typeof r.abstainRate === "string" ? r.abstainRate : fmtPct((r.abstainRate as number) * 100)})` : ""}`,
    r.decisionQuorumText ?? "-",
    r.result,
  ];

  const escape = (v: string) => {
    if (v == null) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };

  const csv = [header, ...rows.map(cells)]
    .map((r) => r.map(escape).join(","))
    .join("\r\n");

  const bom = "\uFEFF";
  const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "vote_results.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const printVotePDF = (rows: VoteSummary[]) => {
  const styles = `
    <style>
      body { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Apple SD Gothic Neo,"Noto Sans KR","Malgun Gothic","맑은 고딕",sans-serif; margin:24px; color:#0f172a; }
      h1 { font-size:18px; margin:0 0 12px; }
      table { width:100%; border-collapse:collapse; font-size:12px; }
      thead th { text-align:center; font-weight:700; border-bottom:1px solid #ddd; padding:8px; background:#f5f7fb; }
      tbody td { border-bottom:1px solid #eee; padding:8px; text-align:center; }
      .badge { display:inline-flex; align-items:center; padding:2px 10px; border-radius:9999px; font-weight:700; font-size:12px; color:#fff; }
      .badge--passed { background:#17a34a; }
      .badge--failed { background:#dc2626; }
      @page { size:A4; margin:16mm; }
    </style>
  `;

  const rowHtml = rows
    .map((r) => {
      const passed = r.result === "가결";
      const agreeText =
        `${r.agree}` +
        (r.agreeRate != null
          ? ` (${typeof r.agreeRate === "string" ? r.agreeRate : fmtPct((r.agreeRate as number) * 100)})`
          : "");
      const disagreeText =
        `${r.disagree}` +
        (r.disagreeRate != null
          ? ` (${typeof r.disagreeRate === "string" ? r.disagreeRate : fmtPct((r.disagreeRate as number) * 100)})`
          : "");
      const abstainText =
        `${r.abstain}` +
        (r.abstainRate != null
          ? ` (${typeof r.abstainRate === "string" ? r.abstainRate : fmtPct((r.abstainRate as number) * 100)})`
          : "");
      return `
        <tr>
          <td>${r.agendaTitle}${r.resolutionType ? ` <span style="color:#777;font-size:12px">(${r.resolutionType})</span>` : ""}</td>
          <td>${agreeText}</td>
          <td>${disagreeText}</td>
          <td>${abstainText}</td>
          <td>${r.decisionQuorumText ?? "-"}</td>
          <td><span class="badge ${passed ? "badge--passed" : "badge--failed"}">${r.result}</span></td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <html>
      <head><meta charset="utf-8" />${styles}</head>
      <body>
        <h1>안건별 투표 결과</h1>
        <table>
          <thead>
            <tr>
              <th>안건</th>
              <th>찬성</th>
              <th>반대</th>
              <th>기권</th>
              <th>의결정족수</th>
              <th>결과</th>
            </tr>
          </thead>
          <tbody>${rowHtml}</tbody>
        </table>
        <script>
          window.onload = () => {
            window.print();
            setTimeout(() => window.close(), 100);
          };
        </script>
      </body>
    </html>
  `;

  const win = window.open("", "_blank", "width=1024,height=768");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
};
/* ===== [추가 끝] ===== */

const dummy: VoteSummary[] = [
  {
    agendaTitle: "제1호 재무제표 승인",
    agree: 890,
    disagree: 68,
    abstain: 42,
    agreeRate: "89.0%",
    disagreeRate: "6.8%",
    abstainRate: "4.2%",
    result: "가결",
    resolutionType: "보통결의",
    decisionQuorumText: "89.0% (충족)",
  },
  {
    agendaTitle: "제2호 이사 선임",
    agree: 820,
    disagree: 140,
    abstain: 40,
    agreeRate: "82.0%",
    disagreeRate: "14.0%",
    abstainRate: "4.0%",
    result: "가결",
    resolutionType: "보통결의",
    decisionQuorumText: "82.0% (충족)",
  },
  {
    agendaTitle: "제3호 정관 변경",
    agree: 640,
    disagree: 260,
    abstain: 100,
    agreeRate: "64.0%",
    disagreeRate: "26.0%",
    abstainRate: "10.0%",
    result: "부결",
    resolutionType: "특별결의",
    decisionQuorumText: "64.0% (미충족)",
  },
];

type AgendaItem = { id: number; title: string; description?: string; type?: string };

function extractOrderFromTitle(title: string): number {
  const m = String(title ?? "").match(/\d+/);
  return m ? parseInt(m[0], 10) : Number.MAX_SAFE_INTEGER;
}

const VoteResultSummary: React.FC<Props> = ({ data }) => {
  const { meetingId } = useParams<{ meetingId: string }>();

  const [autoRows, setAutoRows] = useState<VoteSummary[] | null>(null);
  const [loading, setLoading] = useState(false);

  const rows = useMemo(() => {
    if (Array.isArray(data) && data.length > 0) return data;
    if (Array.isArray(autoRows) && autoRows.length > 0) return autoRows;
    return dummy;
  }, [data, autoRows]);

  useEffect(() => {
    if (data && data.length > 0) return;
    if (!meetingId) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        await axiosInstance.get(`/v1/meeting/id/${meetingId}`).catch(() => null);

        const { data: agendas } = await axiosInstance.get<AgendaItem[]>(
          `/v1/agenda/meeting/${meetingId}`
        );
        const sorted = (Array.isArray(agendas) ? agendas : [])
          .slice()
          .sort((a, b) => {
            const na = extractOrderFromTitle(a?.title ?? "");
            const nb = extractOrderFromTitle(b?.title ?? "");
            if (na !== nb) return na - nb;
            return (a?.title ?? "").localeCompare(b?.title ?? "", "ko", { numeric: true });
          });

        const results: VoteSummary[] = [];
        for (const ag of sorted) {
          try {
            const { data: r } = await axiosInstance.get<any>(`/v1/vote/result/${ag.id}`);

            const agree    = Number(r?.approval ?? 0);
            const disagree = Number(r?.opposite ?? r?.oppose ?? r?.against ?? 0);
            const abstain  = Number(r?.abstain ?? 0);
            const voted    = Number(r?.voteStocks ?? agree + disagree + abstain);

            const agreeRateNum    = voted > 0 ? agree / voted : undefined;    // 0~1
            const disagreeRateNum = voted > 0 ? disagree / voted : undefined; // 0~1
            const abstainRateNum  = voted > 0 ? abstain / voted : undefined;  // 0~1

            const resType = ag?.type ?? "보통결의";
            const threshold = /특별/.test(resType) ? 66.6667 : 50.0;
            const agreePct = agreeRateNum != null ? agreeRateNum * 100 : null;
            const quorumText =
              agreePct == null ? "-" : `${agreePct.toFixed(1)}% (${agreePct >= threshold ? "충족" : "미충족"})`;

            const passed = agree > (disagree + abstain);
            const result = passed ? "가결" : "부결";

            results.push({
              agendaTitle: ag.title ?? `안건 #${ag.id}`,
              agree,
              disagree,
              abstain,
              agreeRate: agreeRateNum,
              disagreeRate: disagreeRateNum,
              abstainRate: abstainRateNum,
              result,
              resolutionType: resType,
              decisionQuorumText: quorumText,
            });
          } catch {
            continue;
          }
        }

        if (!cancelled) setAutoRows(results);
      } catch {
        if (!cancelled) setAutoRows(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [data, meetingId]);

  const headerCells = useMemo(
    () =>
      ["안건", "찬성", "반대", "기권", "의결정족수", "결과"].map((label) => (
        <th key={label}>{label}</th>
      )),
    []
  );

  return (
    <div className="vote-result-summary">
      <div className="vote-header-row">
        <h4>안건별 투표 결과</h4>
        <div className="button-group">
          {/* [변경] SpeechLog와 동일 동작의 CSV/PDF 버튼 */}
          <button className="download-btn" disabled={loading} onClick={() => exportVoteCSV(rows)}>
            CSV 다운로드
          </button>
          <button className="download-btn" disabled={loading} onClick={() => printVotePDF(rows)}>
            PDF 저장
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="vote-table">
          <thead>
            <tr>{headerCells}</tr>
          </thead>
          <tbody>
            {rows && rows.length > 0 ? (
              rows.map((r, idx) => {
                const isPassed = r.result === "가결";
                return (
                  <tr key={`${r.agendaTitle}-${idx}`}>
                    <td>
                      {r.agendaTitle}
                      {r.resolutionType ? (
                        <span style={{ marginLeft: 8, color: "#777", fontSize: 12 }}>
                          ({r.resolutionType})
                        </span>
                      ) : null}
                    </td>
                    <td>
                      {fmtNum(r.agree)}표
                      {r.agreeRate != null &&
                        ` (${typeof r.agreeRate === "string" ? r.agreeRate : fmtPct((r.agreeRate as number) * 100)})`}
                    </td>
                    <td>
                      {fmtNum(r.disagree)}표
                      {r.disagreeRate != null &&
                        ` (${typeof r.disagreeRate === "string" ? r.disagreeRate : fmtPct((r.disagreeRate as number) * 100)})`}
                    </td>
                    <td>
                      {fmtNum(r.abstain)}표
                      {r.abstainRate != null &&
                        ` (${typeof r.abstainRate === "string" ? r.abstainRate : fmtPct((r.abstainRate as number) * 100)})`}
                    </td>
                    <td>{r.decisionQuorumText ?? "-"}</td>
                    <td>
                      <span
                        className="badge"
                        style={{ background: isPassed ? "#17a34a" : "#dc2626", color: "#fff" }}
                      >
                        {r.result}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "#888" }}>
                  {loading ? "불러오는 중..." : "표시할 데이터가 없습니다."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VoteResultSummary;
