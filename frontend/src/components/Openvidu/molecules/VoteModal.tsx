import React, { useEffect, useMemo, useState } from 'react';
import Modal from '../../Modal_vote';
import './VoteModal.css';
import axiosInstance from '../../../hooks/axiosInstance';

interface VoteFormData {
  찬성: number;
  반대: number;
  기권: number;
}

interface VoteModalProps {
  title: string;
  description: string;
  agendaId: number;
  totalShares: number;           // 본인 보유 주식 수
  isUninomial: boolean;          // false = 통일, true = 불통일
  onClose: () => void;
  onSubmit: (voteData: VoteFormData) => void;
}

// ───── 설정: 프로젝트에 맞게 조정 ─────
const VOTE_ENDPOINT = '/v1/poll/vote';

// API 응답(위임장) 스키마: 스샷 기준
type ProxyItem = {
  proxyId?: number;
  meetingId?: number;            // ← 필터에 사용
  jujuNum?: string;              // 위임자 이름
  delegatedStocks?: number;      // 위임 주식 수
  status?: string;               // '승인' 등
  [k: string]: any;
};

// 화면에서 선택 가능한 투표 주체
type Voter =
  | { kind: 'self'; key: 'self'; label: string; shares: number }
  | { kind: 'proxy'; key: string; label: string; shares: number; proxyId?: number };

const VoteModal: React.FC<VoteModalProps> = ({
  title,
  description,
  agendaId,
  totalShares,
  isUninomial,
  onClose,
  onSubmit,
}) => {
  type OptionType = '찬성' | '반대' | '기권';

  const [selectedOption, setSelectedOption] = useState<OptionType | null>(null);
  const [manualVotes, setManualVotes] = useState<VoteFormData>({ 찬성: 0, 반대: 0, 기권: 0 });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // 위임장/탭
  const [proxyList, setProxyList] = useState<ProxyItem[]>([]);
  const [proxyLoading, setProxyLoading] = useState(false);
  const [proxyError, setProxyError] = useState<string | null>(null);
  const [activeKey, setActiveKey] = useState<string>('self'); // 'self' | 'proxy:ID'

  const format = (n: number) => n.toLocaleString();

  // ───────────── sessionStorage에서 id 추출 ─────────────
  const getIdsFromSession = (): { meetingId?: number; memberId?: number } => {
    const raw = sessionStorage.getItem('meeting.join') || sessionStorage.getItem('MEETING_JOIN');
    if (!raw) return {};
    try {
      const j = JSON.parse(raw);
      // 내 프로젝트에서 roomId가 곧 meetingId로 쓰이고 있음
      const meetingId = Number(j.roomId ?? j.meetingId);
      const memberId  = Number(j.userId ?? j.memberId);
      return {
        meetingId: Number.isFinite(meetingId) ? meetingId : undefined,
        memberId : Number.isFinite(memberId)  ? memberId  : undefined,
      };
    } catch {
      return {};
    }
  };

  // ───────────── 위임장 조회 (현재 총회만) ─────────────
  useEffect(() => {
    const { memberId, meetingId } = getIdsFromSession();
    if (!memberId) return;

    let cancelled = false;
    (async () => {
      try {
        setProxyLoading(true);
        setProxyError(null);

        const res = await axiosInstance.get(`/v1/proxy-file/member/${memberId}`);
        const raw = res?.data;

        const all: ProxyItem[] =
          (Array.isArray(raw) && raw) ||
          (Array.isArray(raw?.list) && raw.list) ||
          (Array.isArray(raw?.lists) && raw.lists) ||
          (Array.isArray(raw?.data) && raw.data) ||
          [];

        // ✅ 현재 접속한 총회(meetingId)만 남김 (+원하면 '승인'만)
        const filtered = all.filter((p) => {
          const okMeeting = meetingId ? Number(p.meetingId) === Number(meetingId) : true;
          // const okStatus  = p.status === '승인'; // 필요시 주석 해제
          return okMeeting; // && okStatus;
        });
        console.log("필터링", filtered)

        if (!cancelled) setProxyList(filtered);
      } catch (e: any) {
        if (!cancelled) {
          console.error('[proxy fetch error]', e?.response || e);
          setProxyError('위임장 정보를 불러오지 못했습니다.');
        }
      } finally {
        if (!cancelled) setProxyLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, []);

  // voters = 본인 + (필터된) 위임자들
  const voters: Voter[] = useMemo(() => {
    const base: Voter[] = [{ kind: 'self', key: 'self', label: '본인', shares: Math.max(0, totalShares || 0) }];

    const proxies: Voter[] = proxyList.map((p, idx) => {
      const name = (p.jujuNum ?? '').trim() || `위임자 #${idx + 1}`;
      const shares = Number.isFinite(Number(p.delegatedStocks)) ? Number(p.delegatedStocks) : 0;
      return {
        kind: 'proxy',
        key: `proxy:${p.proxyId ?? idx}`,
        label: name,
        shares: Math.max(0, shares),
        proxyId: p.proxyId,
      };
    });

    return [...base, ...proxies];
  }, [proxyList, totalShares]);

  // 현재 선택된 투표 주체
  const activeVoter = useMemo(() => voters.find(v => v.key === activeKey) ?? voters[0], [voters, activeKey]);
  const activeShares = activeVoter?.shares ?? 0;

  // 탭 바뀌면 선택/입력 초기화
  useEffect(() => {
    setSelectedOption(null);
    setManualVotes({ 찬성: 0, 반대: 0, 기권: 0 });
    setError(null);
  }, [activeKey]);

  // ───────────── 입력 핸들러 (불통일) ─────────────
  const handleChange = (field: keyof VoteFormData, value: number) => {
    const v = Math.max(0, Number(value) || 0);
    const next = { ...manualVotes, [field]: v };
    const sum = next.찬성 + next.반대 + next.기권;

    if (sum > activeShares) setError(`총 투표 수가 선택한 탭의 보유 주식 수(${format(activeShares)}주)를 초과할 수 없습니다.`);
    else setError(null);

    setManualVotes(next);
  };

  // 통일 투표 선택 시, 해당 탭 지분을 한쪽에 몰아주기 (isUninomial=false가 통일)
  const pickOption = (opt: OptionType) => {
    setSelectedOption(opt);
    if (isUninomial) return; // 불통일이면 자동 배분 안 함
    const next: VoteFormData = { 찬성: 0, 반대: 0, 기권: 0 };
    next[opt] = activeShares;
    setManualVotes(next);
  };

  // ───────────── 제출 ─────────────
  const handleSubmit = async () => {
    if (submitting) return;
    setError(null);

    const { meetingId, memberId } = getIdsFromSession();
    if (!agendaId || !meetingId || !memberId) {
      setError('회의/안건/회원 식별값을 확인할 수 없습니다.');
      return;
    }

    setSubmitting(true);
    try {
      if (!isUninomial) {
        // 통일
        if (!selectedOption) {
          setError('항목을 선택해주세요.');
          setSubmitting(false);
          return;
        }
        const vote: VoteFormData = {
          찬성: selectedOption === '찬성' ? activeShares : 0,
          반대: selectedOption === '반대' ? activeShares : 0,
          기권: selectedOption === '기권' ? activeShares : 0,
        };

        // ✅ 백엔드 호출 → Redis/SSE 반영
        await axiosInstance.post(VOTE_ENDPOINT, {
          meetingId,
          agendaId,
          memberId,
          votes: vote,
          // 선택한 탭이 위임이면 서버가 구분 필요할 때 참고용(미사용이면 무시됨)
          // voterContext: activeVoter.kind,         // 'self' | 'proxy'
          // proxyId: activeVoter.kind === 'proxy' ? activeVoter.proxyId ?? null : null,
        });

        // 낙관적 업데이트(선택)
        window.dispatchEvent(new CustomEvent('vote:submitted', {
          detail: { meetingId, agendaId, memberId, votes: vote }
        }));

        onSubmit(vote);   // 기존 콜백
        onClose();
      } else {
        // 불통일
        const total = manualVotes.찬성 + manualVotes.반대 + manualVotes.기권;
        if (total !== activeShares) {
          setError(`총 투표 수가 선택한 탭의 보유 주식 수(${format(activeShares)}주)와 일치해야 합니다.`);
          setSubmitting(false);
          return;
        }

        await axiosInstance.post(VOTE_ENDPOINT, {
          meetingId,
          agendaId,
          memberId,
          votes: manualVotes,
          // voterContext: activeVoter.kind,
          // proxyId: activeVoter.kind === 'proxy' ? activeVoter.proxyId ?? null : null,
        });

        window.dispatchEvent(new CustomEvent('vote:submitted', {
          detail: { meetingId, agendaId, memberId, votes: manualVotes }
        }));

        onSubmit(manualVotes);
        onClose();
      }
    } catch (err: any) {
      if (err?.response?.status === 409) setError('이미 해당 안건에 투표하셨습니다.');
      else setError('투표 제출 중 오류가 발생했습니다.');
      console.error('[vote submit error]', err?.response || err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal onClose={onClose} className="modal-small">
      <div className="vote-modal-container">
        {/* 헤더 */}
        <div className="vote-modal-header">
          <div className="vote-modal-title">{title}</div>
          <div className="vote-modal-badge">{isUninomial ? '불통일 투표' : '통일 투표'}</div>
        </div>

        {/* 안건 설명 */}
        <div className="vote-content-box">{description}</div>

        {/* ───────────── 위임장 탭 (세그먼트 스타일) ───────────── */}
        <div className="seg-tabs" role="tablist" aria-label="투표 대상">
          {/* 본인 탭 */}
          <button
            type="button"
            role="tab"
            aria-selected={activeKey === 'self'}
            className={`seg-tab ${activeKey === 'self' ? 'active' : ''}`}
            onClick={() => setActiveKey('self')}
            title={`본인 • ${format(totalShares)}주`}
          >
            <span className="seg-label">본인</span>
            <span className="seg-shares">{format(totalShares)}주</span>
          </button>

          {/* 위임자 탭들 */}
          {voters
            .filter(v => v.kind === 'proxy')
            .map(v => (
              <button
                key={v.key}
                type="button"
                role="tab"
                aria-selected={activeKey === v.key}
                className={`seg-tab ${activeKey === v.key ? 'active' : ''}`}
                onClick={() => setActiveKey(v.key)}
                title={`${v.label} • ${format(v.shares)}주`}
              >
                <span className="seg-label">{v.label}</span>
                <span className="seg-shares">{format(v.shares)}주</span>
                <span className="seg-badge">위임</span>
              </button>
            ))}
        </div>

        {/* 보유 주식 수: 현재 탭 기준 */}
        <div className="vote-shares-box">
          보유 주식 수 <strong>{format(activeShares)}주</strong>
        </div>

        {/* 통일 / 불통일 UI */}
        {!isUninomial ? (
          <>
            <div className="vote-select-buttons">
              {(['찬성', '반대', '기권'] as OptionType[]).map((option) => (
                <button
                  key={option}
                  className={`vote-option-btn ${selectedOption === option ? 'selected' : ''}`}
                  onClick={() => pickOption(option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>

            {selectedOption && (
              <div className="vote-row">
                <label>{selectedOption}</label>
                <div>
                  <input type="number" value={activeShares} readOnly />&nbsp;주
                </div>
              </div>
            )}
          </>
        ) : (
          // 불통일
          (['찬성', '반대', '기권'] as (keyof VoteFormData)[]).map((type) => (
            <div className="vote-row" key={type}>
              <label>{type}</label>
              <div>
                <input
                  type="number"
                  value={manualVotes[type]}
                  onChange={(e) => handleChange(type, Number(e.target.value))}
                  min={0}
                />
                &nbsp;주
              </div>
            </div>
          ))
        )}

        {/* 에러 */}
        {error && (
          <p style={{ color: 'red', fontSize: '0.85rem', marginTop: '1rem' }}>
            ⚠️ {error}
          </p>
        )}

        <div className="vote-guide">
          ※ 각 안건당 1회만 투표 가능하며, 제출 후 변경할 수 없습니다.
        </div>

        {/* 푸터 */}
        <div className="vote-modal-footer">
          <button type="button" className="cancel" onClick={onClose}>
            취소
          </button>
          <button
            type="submit"
            className="submit"
            onClick={handleSubmit}
            disabled={submitting || activeShares <= 0}
          >
            투표 제출
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default VoteModal;
