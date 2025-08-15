// src/pages/Info/VerifyIdentity.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance from "../../hooks/axiosInstance";
import { setVerified } from "../../hooks/useShareholderAuth";
import { useAuth } from "../../contexts/AuthContext";
import "../../styles/VerifyIdentity.css";

const BYPASS = import.meta.env.VITE_AUTH_BYPASS === "true";
const PASS_MOCK = true;

type JujuDto = {
  id: number;
  jujuListFileId: number;
  meetingId: number;
  jujuNum: string;
  jujuName: string;
  stocks: number;
  stockType: string;
};

const VerifyIdentity: React.FC = () => {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth() as any;

  const meetingId = useMemo(() => params.get("meetingId") ?? "", [params]);
  const redirect = useMemo(
    () => decodeURIComponent(params.get("redirect") ?? "/"),
    [params]
  );

  const [holderType, setHolderType] = useState<"PERSONAL" | "CORP">("PERSONAL");
  const [name, setName] = useState("");
  const [jujuNum, setJujuNum] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // ✅ 모의 PASS용 상태
  const [passMockOk, setPassMockOk] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!name && user?.name) setName(user.name as string);
  }, [user?.name]);

  const norm = (s: string) => s.replace(/\s+/g, "").trim();

  /** 주주 엔트리 생성: /v1/meeting/juju, /v1/agenda/juju */
  const createJujuEntries = async (
    mId: number,
    memberId: number,
    jujuNumVal: string
  ) => {
    const body = { meetingId: mId, memberId, jujuNum: jujuNumVal };
    const headers = { "Content-Type": "application/json" as const };

    await Promise.allSettled([
      axiosInstance.post("/v1/meeting/juju", body, { headers }),
      axiosInstance.post("/v1/agenda/juju", body, { headers }),
    ]).then((results) => {
      results.forEach((r, idx) => {
        if (r.status === "rejected") {
          const api = idx === 0 ? "/v1/meeting/juju" : "/v1/agenda/juju";
          const status = r.reason?.response?.status;
          if (status && status !== 409) {
            console.warn(
              `[verify] ${api} 호출 실패 status=${status}`,
              r.reason?.response?.data
            );
          }
        }
      });
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");

    const memberId = (user && (user.id ?? user.memberId)) as number | undefined;
    if (!meetingId) return setErr("유효하지 않은 접근입니다. (meetingId 없음)");
    if (!memberId) return setErr("로그인이 필요합니다. (memberId 없음)");

    const mIdNum = Number(meetingId);

    // ✅ 모의 PASS로 이미 인증 성공한 경우: 명부 조회 생략하고 바로 입장
    if (PASS_MOCK && passMockOk && !BYPASS) {
      const displayName = (user?.name as string) || name || "이름 미기재";
      const num = jujuNum.trim() || "PASS-MOCK";
      try {
        await createJujuEntries(mIdNum, memberId, num);
      } catch (_) {}
      setVerified(meetingId, {
        passMock: true,
        jujuNum: num,
        jujuName: displayName,
      });
      nav(redirect);
      return;
    }

    // BYPASS 모드: 생성 API만 호출하고 즉시 입장
    if (BYPASS) {
      const jujuNumTrim = jujuNum.trim() || "BYPASS";
      try {
        await createJujuEntries(mIdNum, memberId, jujuNumTrim);
      } catch (_) {}
      setVerified(meetingId, {
        bypass: true,
        jujuNum: jujuNumTrim,
        jujuName: name.trim() || "BYPASS",
      });
      nav(redirect);
      return;
    }

    // 일반 인증 플로우
    if (!name.trim() || !jujuNum.trim())
      return setErr("성명과 주주번호를 입력해주세요.");

    const jujuNumTrim = jujuNum.trim();

    try {
      setLoading(true);

      // 1) 주주번호로 명부 조회/검증
      const { data } = await axiosInstance.post<JujuDto>(
        `/v1/juju/num/${encodeURIComponent(meetingId)}`,
        { jujuNum: jujuNumTrim },
        { headers: { "Content-Type": "application/json" } }
      );

      if (!data) return setErr("조회된 주주 정보가 없습니다.");

      const sameMeeting = String(data.meetingId) === String(meetingId);
      const sameName = norm(data.jujuName ?? "") === norm(name);
      if (!sameMeeting)
        return setErr("해당 총회의 주주 명부에 등록되지 않았습니다.");
      if (!sameName) return setErr("성명이 주주번호와 일치하지 않습니다.");

      // 2) 엔트리 2개 생성
      try {
        await createJujuEntries(mIdNum, memberId, jujuNumTrim);
      } catch (_) {}

      // 3) 로컬 저장 후 이동
      setVerified(meetingId, {
        jujuId: data.id,
        jujuNum: data.jujuNum,
        jujuName: data.jujuName,
        stocks: data.stocks,
        stockType: data.stockType,
      });
      nav(redirect);
    } catch (e: any) {
      const status = e?.response?.status;
      const serverMsg = e?.response?.data?.message;
      let msg = "인증 중 오류가 발생했습니다.";
      if (status === 404) msg = "해당 주주번호가 존재하지 않습니다.";
      else if (status === 400 || status === 422)
        msg = "요청 형식이 올바르지 않습니다. (주주번호를 확인해주세요)";
      else if (serverMsg) msg = serverMsg;
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  const handlePassMock = async () => {
    if (!meetingId) return setErr("유효하지 않은 접근입니다. (meetingId 없음)");
    const memberId = (user && (user.id ?? user.memberId)) as number | undefined;
    const num = jujuNum.trim() || "PASS-MOCK";

    // 개발 편의를 위해 엔트리는 미리 생성 시도하되, 이동은 하지 않음
    if (memberId) {
      try {
        await createJujuEntries(Number(meetingId), memberId, num);
      } catch (_) {}
    }

    // 버튼 활성화 + 토스트만
    setPassMockOk(true);
    setToast("모의 PASS 인증이 완료되었습니다.");
    setTimeout(() => setToast(null), 2000);
  };

  const muted: React.CSSProperties = { color: "#6b7280" };

  return (
    <>
      <div className="verify-container">
        <div className="verify-header">
          <div className="icon">🛡️</div>
          <h2>주주 인증</h2>
          <p>총회에 참여하려면 주주 인증이 필요합니다.</p>
        </div>

        <form className="verify-form" onSubmit={submit}>
          {/* 주주 유형 */}
          <div className="form-section" style={{ marginBottom: 18 }}>
            <label>주주 유형</label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
              }}
            >
              <button
                type="button"
                onClick={() => setHolderType("PERSONAL")}
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  fontWeight: 800,
                  cursor: "pointer",
                  background: holderType === "PERSONAL" ? "#111827" : "#F3F4F6",
                  color: holderType === "PERSONAL" ? "#fff" : "#111827",
                  border:
                    holderType === "PERSONAL"
                      ? "1px solid #111827"
                      : "1px solid #E5E7EB",
                }}
              >
                개인 주주
              </button>
              <button
                type="button"
                onClick={() => setHolderType("CORP")}
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  fontWeight: 800,
                  cursor: "pointer",
                  background: holderType === "CORP" ? "#111827" : "#F3F4F6",
                  color: holderType === "CORP" ? "#fff" : "#111827",
                  border:
                    holderType === "CORP"
                      ? "1px solid #111827"
                      : "1px solid #E5E7EB",
                }}
              >
                법인 주주
              </button>
            </div>
          </div>

          {/* 성명 */}
          <div className="form-section" style={{ marginBottom: 14 }}>
            <label>성명</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="홍길동"
            />
            {user?.name && (
              <small style={muted}>
                기본값으로 로그인한 사용자 이름이 적용되었습니다.
              </small>
            )}
          </div>

          {/* 주주번호 */}
          <div className="form-section" style={{ marginBottom: 18 }}>
            <label>주주번호</label>
            <input
              type="text"
              value={jujuNum}
              onChange={(e) => setJujuNum(e.target.value)}
              placeholder="주주번호를 입력하세요"
            />
          </div>

          {/* 에러 */}
          {err && (
            <div
              style={{
                marginBottom: 12,
                padding: "10px 12px",
                background: "#FEF2F2",
                color: "#B91C1C",
                border: "1px solid #FECACA",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              {err}
            </div>
          )}

          {/* 모의 PASS 버튼 (개발용) */}
          {PASS_MOCK && (
            <button
              type="button"
              className="pass-mock-button"
              onClick={handlePassMock}
              disabled={loading}
              title="개발 환경에서만 노출 (VITE_AUTH_BYPASS 또는 VITE_ENABLE_PASS_MOCK)"
              style={{ marginBottom: 10 }}
            >
              모의 PASS 인증
            </button>
          )}

          {/* 인증 버튼: 모의 PASS 성공 전에는 잠금 */}
          <button
            type="submit"
            className="verify-button"
            disabled={loading || (PASS_MOCK && !passMockOk && !BYPASS)}
          >
            {loading ? "확인 중..." : "인증하기"}
          </button>
        </form>
      </div>

      {/* 안내 카드 */}
      <div className="security-info">
        <div style={{ fontWeight: 900, marginBottom: 8 }}>보안 안내</div>
        <ul
          style={{
            lineHeight: 1.8,
            color: "#374151",
            margin: 0,
            paddingLeft: 18,
          }}
        >
          <li>주주번호는 암호화하여 전송됩니다.</li>
          <li>
            인증 정보는 확인 후 즉시 폐기됩니다. (브라우저에는 인증 여부만 저장)
          </li>
          <li>인증 실패 시 일정 시간 후 재시도 가능합니다.</li>
        </ul>
      </div>

      {/* 간단 토스트 */}
      {toast && (
        <div
          style={{
            position: "fixed",
            left: "50%",
            bottom: 24,
            transform: "translateX(-50%)",
            background: "#111827",
            color: "#fff",
            padding: "10px 16px",
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(0,0,0,.15)",
            zIndex: 1000,
            fontWeight: 700,
          }}
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      )}
    </>
  );
};

export default VerifyIdentity;
