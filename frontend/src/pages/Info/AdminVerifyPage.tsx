import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../hooks/axiosInstance';
import '../../styles/AdminVerify.css';

type MemberMe = {
  name?: string;
  role?: 'USER' | 'ADMIN' | string;
  email?: string;
  phone?: string;
};

type MeetingLite = {
  meetingId?: number;
  id?: number;
  companyName?: string;
  title?: string;
};

export default function AdminVerifyPage() {
  const nav = useNavigate();

  // 로그인된 사용자 정보
  const [me, setMe] = useState<MemberMe | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [passOK, setPassOK] = useState(false);

  // 회사명 자동완성 목록
  const [ongoing, setOngoing] = useState<MeetingLite[]>([]);
  const [upcoming, setUpcoming] = useState<MeetingLite[]>([]);
  const [company, setCompany] = useState(localStorage.getItem('adminCompany') || '');

  useEffect(() => {
    let mounted = true;

    // 내 정보
    (async () => {
      try {
        const res = await axiosInstance.get('/v1/member/me', { withCredentials: true });
        if (!mounted) return;
        setMe(res.data ?? null);
        // 이미 관리자면 Step1 패스
        if (res?.data?.role === 'ADMIN') setPassOK(true);
      } catch {
        // 로그인 안 되어 있으면 로그인 페이지로
        nav('/login');
      } finally {
        if (mounted) setLoadingMe(false);
      }
    })();

    // 회사명 자동완성 소스
    (async () => {
      try {
        const [a, b] = await Promise.all([
          axiosInstance.get('/v1/meeting/status/ongoing', { withCredentials: true }),
          axiosInstance.get('/v1/meeting/status/upcoming', { withCredentials: true }),
        ]);
        if (!mounted) return;
        setOngoing(a.data ?? []);
        setUpcoming(b.data ?? []);
      } catch {
        // 회사명 목록이 없어도 인증은 진행 가능하므로 무시
      }
    })();

    return () => {
      mounted = false;
    };
  }, [nav]);

  const companyOptions = useMemo(() => {
    const all = [...ongoing, ...upcoming];
    const set = new Set<string>();
    all.forEach((m) => {
      const c = (m.companyName ?? '').trim();
      if (c) set.add(c);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [ongoing, upcoming]);

  const onVerify = async () => {
    if (!me) return;
    setSubmitting(true);
    try {
      // 실제 PASS 대신 role만 ADMIN으로 승격 (이름은 현재 계정의 이름 사용)
      await axiosInstance.patch(
        '/v1/member',
        { name: me.name ?? '', role: 'ADMIN' },
        { withCredentials: true }
      );
      setPassOK(true);
      setMe((prev) => ({ ...(prev || {}), role: 'ADMIN' }));
      alert('관리자 권한 등록이 완료되었습니다.');
    } catch (e: any) {
      alert(e?.response?.data?.message ?? '권한 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const onFinish = () => {
    if (!passOK) return alert('먼저 PASS 인증을 완료해주세요.');
    if (!company.trim()) return alert('기업명을 선택(입력)해주세요.');
    localStorage.setItem('adminCompany', company.trim());
    alert(`관리자 설정 완료: ${company}`);
    nav('/adminmypage'); // 필요 시 경로 변경
  };

  return (
    <div className="adminv-wrap">
      <h2 className="adminv-title">관리자 인증</h2>

      {/* STEP 1. 모의 PASS 인증 (버튼 하나) */}
      <section className="card adminv-card">
        <div className="card-head">
          <div className="card-title">STEP 1. PASS 인증</div>
          {passOK && <span className="chip chip-ok">완료</span>}
        </div>

        {loadingMe ? (
          <div>내 정보를 불러오는 중…</div>
        ) : (
          <>
            <div className="form-group">
              <div className="label">현재 계정</div>
              <div>
                <b>{me?.name || '이름 없음'}</b>
                {me?.email ? <span style={{ marginLeft: 6, color: '#6b7280' }}>({me.email})</span> : null}
                <span className="chip" style={{ marginLeft: 8 }}>
                  ROLE: {me?.role || 'USER'}
                </span>
              </div>
              <p className="help">버튼을 누르면 이 계정을 관리자(ADMIN) 권한으로 전환합니다.</p>
            </div>

            <div className="actions">
              <button className="btn primary" disabled={submitting || passOK} onClick={onVerify}>
                {submitting ? '인증 중…' : passOK ? '인증 완료' : 'PASS 인증하기'}
              </button>
            </div>
          </>
        )}
      </section>

      {/* STEP 2. 기업명 선택 */}
      <section className="card adminv-card">
        <div className="card-head">
          <div className="card-title">STEP 2. 기업명 선택</div>
        </div>

        <div className="form-group">
          <label className="label">기업명</label>
          <input
            className="input"
            list="company-list"
            placeholder="기업명을 선택하거나 직접 입력"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            disabled={!passOK}
          />
          <datalist id="company-list">
            {companyOptions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <p className="help">
            주주총회 목록에서 수집한 기업명을 자동완성으로 제공합니다. 목록에 없으면 직접 입력하세요.
          </p>
        </div>

        <div className="actions">
          <button className="btn" onClick={() => nav(-1)}>이전</button>
          <button className="btn primary" disabled={!passOK || !company.trim()} onClick={onFinish}>
            관리자 설정 완료
          </button>
        </div>
      </section>
    </div>
  );
}
