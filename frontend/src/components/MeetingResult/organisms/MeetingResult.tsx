// src/pages/Meeting/MeetingResultPage.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import "dayjs/locale/ko";
import {
  getMeeting,
  getMeetingJujuList,
  updateMeetingJujuVoice,
  MeetingDto,
  MeetingJujuDto,
  MeetingJujuUpdateRequest,
} from "../../../api/meetingResult";

dayjs.locale("ko");

const nf = (n: number | undefined | null) =>
  typeof n === "number" ? n.toLocaleString() : "-";

const MeetingResultPage: React.FC = () => {
  const { meetingId: meetingIdParam } = useParams<{ meetingId: string }>();
  const meetingId = Number(meetingIdParam);

  if (!Number.isFinite(meetingId)) {
    return <div className="p-6 text-red-600">잘못된 회의 ID입니다.</div>;
  }

  const [meeting, setMeeting] = useState<MeetingDto | null>(null);
  const [jujus, setJujus] = useState<MeetingJujuDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [savingVoice, setSavingVoice] = useState<number | null>(null); // memberId while saving

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const [m, list] = await Promise.all([
          getMeeting(meetingId),
          getMeetingJujuList(meetingId),
        ]);
        if (!alive) return;
        setMeeting(m);
        setJujus(list || []);
        setErr(null);
      } catch (e: any) {
        setErr(
          e?.response?.data?.message || e?.message || "불러오기에 실패했습니다."
        );
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [meetingId]);

  const stats = useMemo(() => {
    const total = jujus.length;
    const voiceYes = jujus.filter((j) => j.voice).length;
    const sumStocks = jujus.reduce((acc, j) => acc + (j.stocks || 0), 0);
    const sumVoting = jujus.reduce((acc, j) => acc + (j.voting || 0), 0);
    return { total, voiceYes, sumStocks, sumVoting };
  }, [jujus]);

  async function onToggleVoice(j: MeetingJujuDto) {
    try {
      setSavingVoice(j.memberId);
      const payload: MeetingJujuUpdateRequest = {
        meetingId: j.meetingId,
        memberId: j.memberId,
        jujuNum: j.jujuNum,
        voice: !j.voice,
      };
      const updated = await updateMeetingJujuVoice(payload);
      // 로컬 상태 반영
      setJujus((prev) =>
        prev.map((x) =>
          x.memberId === updated.memberId ? { ...x, voice: updated.voice } : x
        )
      );
    } catch (e: any) {
      alert(e?.response?.data?.message || e?.message || "발언권 업데이트 실패");
    } finally {
      setSavingVoice(null);
    }
  }

  if (loading) return <div className="p-6">불러오는 중…</div>;
  if (err) return <div className="p-6 text-red-600">에러: {err}</div>;

  return (
    <div className="p-6 space-y-12">
      {/* 헤더 */}
      <section className="space-y-1">
        <h1 className="text-2xl font-bold">주주총회 결과</h1>
        {meeting && (
          <p className="text-gray-600">
            {meeting.companyName} · {meeting.title} ·{" "}
            {dayjs(meeting.datetime).format("YYYY.MM.DD (ddd) A h시")} ·{" "}
            {meeting.status}
          </p>
        )}
      </section>

      {/* 참석자(총회 주주) 요약 */}
      <section>
        <h2 className="text-xl font-semibold mb-3">참석자 요약</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="총 인원" value={nf(stats.total)} />
          <Stat label="발언권 부여" value={nf(stats.voiceYes)} />
          <Stat label="보유주식 합계" value={nf(stats.sumStocks)} />
          <Stat label="의결권 합계" value={nf(stats.sumVoting)} />
        </div>
      </section>

      {/* 참석자(총회 주주) 목록 */}
      <section>
        <h2 className="text-xl font-semibold mb-3">참석자 목록</h2>
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-[820px] w-full">
            <thead className="bg-gray-50">
              <tr className="text-left">
                <Th>회원ID</Th>
                <Th>이름</Th>
                <Th>주주번호</Th>
                <Th className="text-right">보유주식</Th>
                <Th className="text-right">의결권</Th>
                <Th>발언권</Th>
                <Th>액션</Th>
              </tr>
            </thead>
            <tbody>
              {jujus.map((j) => (
                <tr key={j.memberId} className="border-t">
                  <Td>{j.memberId}</Td>
                  <Td>{j.name}</Td>
                  <Td>{j.jujuNum}</Td>
                  <Td className="text-right">{nf(j.stocks)}</Td>
                  <Td className="text-right">{nf(j.voting)}</Td>
                  <Td>
                    <Badge
                      text={j.voice ? "부여" : "없음"}
                      tone={j.voice ? "ok" : "muted"}
                    />
                  </Td>
                  <Td>
                    <button
                      disabled={savingVoice === j.memberId}
                      onClick={() => onToggleVoice(j)}
                      className="px-3 py-1 border rounded-md hover:bg-gray-50 disabled:opacity-60"
                    >
                      {j.voice ? "발언권 회수" : "발언권 부여"}
                    </button>
                  </Td>
                </tr>
              ))}
              {jujus.length === 0 && (
                <tr>
                  <Td colSpan={7} className="text-center text-gray-500">
                    목록이 없습니다.
                  </Td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* TODO 섹션들: 스펙 받는 즉시 연결 */}
      <section>
        <h2 className="text-xl font-semibold mb-3">의안별 투표 결과</h2>
        <Placeholder>
          스웨거 스펙 미제공 — 엔드포인트/스키마 주면 바로 연동
        </Placeholder>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">위임장 접수 현황</h2>
        <Placeholder>
          스웨거 스펙 미제공 — 엔드포인트/스키마 주면 바로 연동
        </Placeholder>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">불통일(분할) 의결권</h2>
        <Placeholder>
          스웨거 스펙 미제공 — 엔드포인트/스키마 주면 바로 연동
        </Placeholder>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-3">사전 질문</h2>
        <Placeholder>
          스웨거 스펙 미제공 — 엔드포인트/스키마 주면 바로 연동
        </Placeholder>
      </section>
    </div>
  );
};

const Stat: React.FC<{ label: string; value?: string | number }> = ({
  label,
  value,
}) => (
  <div className="bg-white border rounded-lg p-3">
    <div className="text-xs text-gray-500">{label}</div>
    <div className="text-lg font-semibold">{value ?? "-"}</div>
  </div>
);

const Th: React.FC<React.HTMLAttributes<HTMLTableCellElement>> = ({
  children,
  className,
  ...rest
}) => (
  <th className={`px-3 py-2 font-semibold ${className || ""}`} {...rest}>
    {children}
  </th>
);

const Td: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  children,
  className,
  ...rest
}) => (
  <td className={`px-3 py-2 ${className || ""}`} {...rest}>
    {children}
  </td>
);

const Badge: React.FC<{ text: string; tone?: "ok" | "muted" | "warn" }> = ({
  text,
  tone = "muted",
}) => {
  const toneClass =
    tone === "ok"
      ? "border-green-500 text-green-700"
      : tone === "warn"
      ? "border-yellow-500 text-yellow-700"
      : "border-gray-400 text-gray-700";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs ${toneClass}`}
    >
      {text}
    </span>
  );
};

const Placeholder: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="border rounded-md p-4 text-sm text-gray-600 bg-gray-50">
    {children}
  </div>
);

export default MeetingResultPage;
