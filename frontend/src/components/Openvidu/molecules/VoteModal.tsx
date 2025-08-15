import React, {useState} from 'react';
import Modal from '../../Modal_vote';
import './VoteModal.css';
import axiosInstance from '../../../hooks/axiosInstance';


interface VoteFormData {
    찬성: number;
    반대: number;
    기권: number;
}

interface VoteModalProps {
<<<<<<< HEAD
  title: string;
  description: string;
  totalShares: number;
  isUninomial: boolean; // false = 통일, true = 불통일
  onClose: () => void;
  onSubmit: (voteData: VoteFormData) => void;
}

const VoteModal: React.FC<VoteModalProps> = ({
  title,
  description,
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
=======
    totalShares: number;
    isUninomial: boolean; // false = 통일, true = 불통일
    onClose: () => void;
    onSubmit: (voteData: VoteFormData) => void;
}

const VoteModal: React.FC<VoteModalProps> = ({
                                                 totalShares,
                                                 isUninomial,
                                                 onClose,
                                                 onSubmit,
                                             }) => {
    type OptionType = '찬성' | '반대' | '기권';
    const [selectedOption, setSelectedOption] = useState<OptionType | null>(null);
    const [manualVotes, setManualVotes] = useState<VoteFormData>({찬성: 0, 반대: 0, 기권: 0});
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
>>>>>>> dev

    // ✅ 공통: meetingId/agendaId/memberId 해석(상위/전역에서 세팅해 둔다고 가정)
    function resolveIds() {
        const qs = new URLSearchParams(window.location.search);
        const meetingId =
            Number(localStorage.getItem('meetingId') ||
                sessionStorage.getItem('meetingId') ||
                qs.get('meetingId') || 0);

        const agendaId = Number(localStorage.getItem('activeAgendaId') || 0);
        const memberId = Number(localStorage.getItem('memberId') || 0);

        return {meetingId, agendaId, memberId};
    }

    // 🔹 불통일 투표일 때 실시간 유효성 검사
    const handleChange = (field: keyof VoteFormData, value: number) => {
        const updated = {...manualVotes, [field]: value};
        const sum = updated.찬성 + updated.반대 + updated.기권;

        if (sum > totalShares) {
            setError(`총 투표 수가 보유 주식 수(${totalShares}주)를 초과할 수 없습니다.`);
        } else {
            setError(null);
        }

        setManualVotes(updated);
    };

    const handleSubmit = async () => {
        setError(null);

        // ✅ 공통 ID 확보
        const {meetingId, agendaId, memberId} = resolveIds();
        if (!meetingId || !agendaId || !memberId) {
            setError('회의/안건/회원 식별값을 확인할 수 없습니다. 잠시 후 다시 시도해주세요.');
            return;
        }

        // 통일 투표
        if (!isUninomial) {
            if (!selectedOption) {
                setError('항목을 선택해주세요.');
                return;
            }

            const vote: VoteFormData = {
                찬성: selectedOption === '찬성' ? totalShares : 0,
                반대: selectedOption === '반대' ? totalShares : 0,
                기권: selectedOption === '기권' ? totalShares : 0,
            };

            try {
                setSubmitting(true);
                // ✅ 서버로 투표 POST (Redis/Postgres 반영은 서버가 처리)
                await axiosInstance.post('/v1/poll/vote', {
                    meetingId,
                    agendaId,
                    memberId,
                    votes: vote, // 맵 구조 -> { "찬성": number, "반대": number, "기권": number }
                });

                onSubmit(vote);   // 기존 동작 유지
                onClose();        // 필요 시 닫기
            } catch (err: any) {
                if (err?.response?.status === 409) {
                    setError('이미 해당 안건에 투표하셨습니다.');
                } else {
                    setError('투표 제출 중 오류가 발생했습니다.');
                }
            } finally {
                setSubmitting(false);
            }

        } else {
            // 불통일 투표 유효성 검사
            const total = manualVotes.찬성 + manualVotes.반대 + manualVotes.기권;
            if (total !== totalShares) {
                // 기존 메시지 톤 유지 (초과 문구)
                setError(`총 투표 수가 보유 주식 수(${totalShares}주)를 초과할 수 없습니다.`);
                return;
            }

            try {
                setSubmitting(true);
                await axiosInstance.post('/v1/poll/vote', {
                    meetingId,
                    agendaId,
                    memberId,
                    votes: manualVotes,
                });

                onSubmit(manualVotes);
                onClose();
            } catch (err: any) {
                if (err?.response?.status === 409) {
                    setError('이미 해당 안건에 투표하셨습니다.');
                } else {
                    setError('투표 제출 중 오류가 발생했습니다.');
                }
            } finally {
                setSubmitting(false);
            }
        }
    };

<<<<<<< HEAD
  return (
    <Modal onClose={onClose} className="modal-small">
      <div className="vote-modal-container">
        <div className="vote-modal-header">
          <div className="vote-modal-title">{title}</div>
          <div className="vote-modal-badge">{isUninomial ? '불통일 투표' : '통일 투표'}</div>
        </div>

        <div className="vote-content-box">
          {description}
        </div>

        <div className="vote-shares-box">
          보유 주식 수 <strong>{totalShares}주</strong>
        </div>

        {/* 🔽 통일 투표 */}
        {!isUninomial ? (
          <>
            <div className="vote-select-buttons">
              {(['찬성', '반대', '기권'] as OptionType[]).map((option) => (
                <button
                  key={option}
                  className={`vote-option-btn ${selectedOption === option ? 'selected' : ''}`}
                  onClick={() => setSelectedOption(option)}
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
                  <input type="number" value={totalShares} readOnly />
                  &nbsp;주
=======
    return (
        <Modal onClose={onClose} className="modal-small">
            <div className="vote-modal-container">
                <div className="vote-modal-header">
                    <div className="vote-modal-title">제1호 안건 투표</div>
                    <div className="vote-modal-badge">{isUninomial ? '불통일 투표' : '통일 투표'}</div>
                </div>

                <div className="vote-content-box">
                    제34기(2024년 1월 1일부터 2024년 12월 31일까지) 재무제표를 승인하는 안건입니다.
                </div>

                <div className="vote-shares-box">
                    보유 주식 수 <strong>{totalShares}주</strong>
                </div>

                {/* 🔽 통일 투표 */}
                {!isUninomial ? (
                    <>
                        <div className="vote-select-buttons">
                            {(['찬성', '반대', '기권'] as OptionType[]).map((option) => (
                                <button
                                    key={option}
                                    className={`vote-option-btn ${selectedOption === option ? 'selected' : ''}`}
                                    onClick={() => setSelectedOption(option)}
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
                                    <input type="number" value={totalShares} readOnly/>
                                    &nbsp;주
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    /* 🔽 불통일 투표 */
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

                {/* 에러 메시지 */}
                {error && (
                    <p style={{color: 'red', fontSize: '0.85rem', marginTop: '1rem'}}>
                        ⚠️ {error}
                    </p>
                )}

                <div className="vote-guide">
                    ※ 각 안건당 1회만 투표 가능하며, 제출 후 변경할 수 없습니다.
                </div>

                <div className="vote-modal-footer">
                    <button type="button" className="cancel" onClick={onClose}>
                        취소
                    </button>
                    <button type="submit" className="submit" onClick={handleSubmit}>
                        투표 제출
                    </button>
>>>>>>> dev
                </div>
            </div>
        </Modal>
    );
};

export default VoteModal;


<<<<<<< HEAD
=======
// import axios from "axios";


// const handleSubmit = async () => {
//   setError(null);

//   // 통일 투표
//   if (!isUninomial) {
//     if (!selectedOption) {
//       setError("항목을 선택해주세요.");
//       return;
//     }

//     const vote: VoteFormData = {
//       찬성: selectedOption === "찬성" ? totalShares : 0,
//       반대: selectedOption === "반대" ? totalShares : 0,
//       기권: selectedOption === "기권" ? totalShares : 0,
//     };

//     try {
//       await axios.post("/api/votes", {
//         userId: 1,        // 실제 사용자 ID로 대체
//         agendaId: 3,      // 실제 안건 ID로 대체
//         ...vote
//       });

//       alert("투표가 정상적으로 제출되었습니다.");
//       onSubmit(vote);  // 상태 업데이트 및 모달 닫기 등
//     } catch (err: any) {
//       if (err.response?.status === 409) {
//         setError("이미 해당 안건에 투표하셨습니다.");
//       } else {
//         setError("투표 제출 중 오류가 발생했습니다.");
//       }
//     }

//   } else {
//     // 불통일 투표 유효성 검사
//     const total = manualVotes.찬성 + manualVotes.반대 + manualVotes.기권;

//     if (total > totalShares) {
//       setError(`총 투표 수가 보유 주식 수(${totalShares}주)를 초과할 수 없습니다.`);
//       return;
//     }

//     try {
//       await axios.post("/api/votes", {
//         userId: 1,
//         agendaId: 3,
//         ...manualVotes
//       });

//       alert("투표가 정상적으로 제출되었습니다.");
//       onSubmit(manualVotes);
//     } catch (err: any) {
//       if (err.response?.status === 409) {
//         setError("이미 해당 안건에 투표하셨습니다.");
//       } else {
//         setError("투표 제출 중 오류가 발생했습니다.");
//       }
//     }
//   }
// };
>>>>>>> dev
