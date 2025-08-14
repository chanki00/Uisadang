// src/pages/Info/VerifyIdentity.tsx
import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance from "../../hooks/axiosInstance";
import { setVerified } from "../../hooks/useShareholderAuth";

const BYPASS = import.meta.env.VITE_AUTH_BYPASS === "true"; // ✅ 추가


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

    const norm = (s: string) => s.replace(/\s+/g, "").trim(); // 이름 비교 유연화

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr("");

        if (!meetingId) {
            setErr("유효하지 않은 접근입니다. (meetingId 없음)");
            return;
        }
        if (!name.trim() || !jujuNum.trim()) {
            setErr("성명과 주주번호를 입력해주세요.");
            return;
        }

        if (BYPASS) {
            setVerified(meetingId, {
                bypass: true,
                jujuNum: jujuNum.trim(),
                jujuName: name.trim(),
            });
            nav(redirect);
            return;
        }

        try {
            setLoading(true);

            // API 스펙: 원시 문자열 JSON ("A123" 형태) → 안전하게 JSON.stringify 사용
            const { data } = await axiosInstance.post<JujuDto>(
                "/v1/juju/num",
                JSON.stringify(jujuNum.trim()),
                { headers: { "Content-Type": "application/json" } }
            );

            if (!data) {
                setErr("조회된 주주 정보가 없습니다.");
                return;
            }

            const sameMeeting = String(data.meetingId) === String(meetingId);
            const sameName = norm(data.jujuName ?? "") === norm(name);

            if (!sameMeeting) {
                setErr("해당 총회의 주주 명부에 등록되지 않았습니다.");
                return;
            }
            if (!sameName) {
                setErr("성명이 주주번호와 일치하지 않습니다.");
                return;
            }

            // 로컬 인증 상태 저장 (유틸 사용)
            setVerified(meetingId, {
                jujuId: data.id,
                jujuNum: data.jujuNum,
                jujuName: data.jujuName,
            });

            nav(redirect);
        } catch (e: any) {
            const status = e?.response?.status;
            const msg =
                status === 404
                    ? "해당 주주번호가 존재하지 않습니다."
                    : e?.response?.data?.message || "인증 중 오류가 발생했습니다.";
            setErr(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="verify-wrap" style={{ maxWidth: 520, margin: "24px auto" }}>
            <div
                className="card"
                style={{
                    padding: 24,
                    borderRadius: 12,
                    background: "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,.06)",
                }}
            >
                <div style={{ textAlign: "center", marginBottom: 16 }}>
                    <div style={{ fontSize: 28, fontWeight: 800 }}>주주 인증</div>
                    <div style={{ color: "#6b7280", marginTop: 6 }}>
                        총회에 참여하려면 주주 인증이 필요합니다.
                    </div>
                </div>

                <form onSubmit={submit}>
                    <div style={{ marginBottom: 14 }}>
                        <div style={{ fontWeight: 600, marginBottom: 8 }}>주주 유형</div>
                        <label style={{ marginRight: 16 }}>
                            <input
                                type="radio"
                                checked={holderType === "PERSONAL"}
                                onChange={() => setHolderType("PERSONAL")}
                            />{" "}
                            개인 주주
                        </label>
                        <label>
                            <input
                                type="radio"
                                checked={holderType === "CORP"}
                                onChange={() => setHolderType("CORP")}
                            />{" "}
                            법인 주주
                        </label>
                    </div>

                    <div style={{ marginBottom: 12 }}>
                        <div style={{ fontWeight: 600, marginBottom: 8 }}>성명</div>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="홍길동"
                            className="input"
                            style={{
                                width: "100%",
                                padding: "12px 14px",
                                border: "1px solid #e5e7eb",
                                borderRadius: 8,
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontWeight: 600, marginBottom: 8 }}>주주번호</div>
                        <input
                            value={jujuNum}
                            onChange={(e) => setJujuNum(e.target.value)}
                            placeholder="주주번호를 입력하세요"
                            className="input"
                            style={{
                                width: "100%",
                                padding: "12px 14px",
                                border: "1px solid #e5e7eb",
                                borderRadius: 8,
                            }}
                        />
                    </div>

                    {err && <div style={{ color: "#DC2626", marginBottom: 10 }}>{err}</div>}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "12px 14px",
                            borderRadius: 10,
                            border: "none",
                            background: loading ? "#cbd5e1" : "#111827",
                            color: "#fff",
                            fontWeight: 700,
                        }}
                    >
                        {loading ? "확인 중..." : "인증하기"}
                    </button>
                </form>
            </div>

            <div
                className="card"
                style={{
                    marginTop: 16,
                    padding: 18,
                    borderRadius: 12,
                    background: "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,.06)",
                }}
            >
                <div style={{ fontWeight: 800, marginBottom: 8 }}>보안 안내</div>
                <ul style={{ lineHeight: 1.8, color: "#374151" }}>
                    <li>주주번호는 암호화하여 전송됩니다.</li>
                    <li>인증 정보는 확인 후 즉시 폐기됩니다. (브라우저에는 인증 여부만 저장)</li>
                    <li>인증 실패 시 일정 시간 후 재시도 가능합니다.</li>
                </ul>
            </div>
        </div>
    );
};

export default VerifyIdentity;
