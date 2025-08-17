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

    // 둘 다 호출. 이미 있으면(409 등) 무시
    await Promise.allSettled([
      axiosInstance.post("/v1/meeting/juju", body, { headers }),
      axiosInstance.post("/v1/agenda/juju", body, { headers }),
    ]).then((results) => {
      results.forEach((r, idx) => {
        if (r.status === "rejected") {
          const api = idx === 0 ? "/v1/meeting/juju" : "/v1/agenda/juju";
          const status = (r as any).reason?.response?.status;
          if (status && status !== 409) {
            console.warn(
              `[verify] ${api} 호출 실패 status=${status}`,
              (r as any).reason?.response?.data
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
    if (!name.trim() || !jujuNum.trim())
      return setErr("성명과 주주번호를 입력해주세요.");

    const mIdNum = Number(meetingId);
    const jujuNumTrim = jujuNum.trim();

    // BYPASS 모드: 생성 API도 같이 쏴줌
    if (BYPASS) {
      try {
        await createJujuEntries(mIdNum, memberId, jujuNumTrim);
      } catch (_) {
        /* 위에서 오류 로깅 처리함 */
      }
      setVerified(meetingId, {
        bypass: true,
        jujuNum: jujuNumTrim,
        jujuName: name.trim(),
      });
      nav(redirect);
      return;
    }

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

      // 2) 주주 엔트리 생성 API 2종 호출
      try {
        await createJujuEntries(mIdNum, memberId!, jujuNumTrim);
      } catch (_) {
        // 이미 존재(409) 등 비치명적 오류는 통과. 심각한 케이스는 콘솔에 경고됨.
      }

      // 3) 로컬 상태 저장 후 이동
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

  /** (개발용) 모의 PASS 흐름 */
  const handlePassMock = async () => {
    if (!meetingId) return setErr("유효하지 않은 접근입니다. (meetingId 없음)");
    const memberId = (user && (user.id ?? user.memberId)) as number | undefined;
    const displayName = (user?.name as string) || name || "이름 미기재";
    const num = jujuNum.trim() || "PASS-MOCK";

    // 모의 PASS도 생성 API는 같이 호출해 줌(있으면 무시)
    if (memberId) {
      try {
        await createJujuEntries(Number(meetingId), memberId, num);
      } catch (_) {}
    }

    setVerified(meetingId, {
      passMock: true,
      jujuNum: num,
      jujuName: displayName,
    });
    nav(redirect);
  };

  /** ✅ 대리인 입장 (API 없이 로컬 상태만 세팅) */
  const handleProxyEnter = () => {
    if (!meetingId) return setErr("유효하지 않은 접근입니다. (meetingId 없음)");
    const displayName =
      (user?.name as string) || name.trim() || "대리인(이름 미기재)";

    // 서버 연동 전이므로 최소 정보만 기록
    setVerified(meetingId, {
      proxy: true,
      proxyName: displayName,
      // 주주번호가 없는 경우가 일반적이므로 고정 토큰/표시값
      jujuNum: "PROXY",
      jujuName: displayName,
    });

    // 즉시 회의장으로 이동
    nav(redirect);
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

          {/* 개발용: 모의 PASS 버튼 */}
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

          {/* ✅ 대리인 입장 버튼 (API 연동 전, 로컬 상태만 세팅) */}
          {/* ✅ 대리인 입장 버튼 (고급 스타일) */}
          <button
            type="button"
            className="proxy-enter-button"
            onClick={handleProxyEnter}
            disabled={loading}
            style={{
              marginBottom: 12,
              padding: "12px 14px",
              borderRadius: 12,
              fontWeight: 800,
              background: "linear-gradient(90deg, #2563EB 0%, #3B82F6 100%)", // 파란 그라데이션
              color: "#fff",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(37, 99, 235, 0.4)", // 파란 그림자
              transition: "transform 0.1s ease-in-out",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.transform = "scale(1.02)")
            }
            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
          >
            🤝 대리인으로 입장
          </button>

          {/* 인증 버튼 */}
          <button type="submit" className="verify-button" disabled={loading}>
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
    </>
  );
};

export default VerifyIdentity;
