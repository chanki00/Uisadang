// src/pages/DisagreementPage.tsx
import React, { useState, useEffect } from 'react';
import { useUpcomingMeetings } from '../hooks/useUpcomingMeetings';
import { Meeting } from '../types/Meeting';
import '../styles/Disagreement.css';

const DisagreementPage: React.FC = () => {

    const { meetings, loading: meetingsLoading } = useUpcomingMeetings();

    const [selectedMeetingTitle, setSelectedMeetingTitle] = useState<string>('');
    const [selectedAgendaId, setSelectedAgendaId] = useState<number | ''>('');
    const [shareCounts, setShareCounts] = useState({ agree: 0, disagree: 0, abstain: 0 });
    const [reason, setReason] = useState('');
    const [file, setFile] = useState<File | null>(null);


    // 더미 안건 데이터 (총회 선택 후 실제 API 호출로 대체 가능)
    const agendaOptions = [
        { id: 1, title: '제1호 안건: 재무제표 승인' },
        { id: 2, title: '제2호 안건: 이사 선임' },
    ];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedMeetingTitle || selectedAgendaId === '' || !file) {
            alert('모든 필수 정보를 입력해주세요.');
            return;
        }

        const selectedMeeting = meetings.find(m => m.title === selectedMeetingTitle);
        if (!selectedMeeting) {
            alert('총회 정보가 올바르지 않습니다.');
            return;
        }


        const formData = new FormData();
        formData.append('title', selectedMeetingTitle);
        formData.append('agendaId', String(selectedAgendaId));
        formData.append('agreeShares', String(shareCounts.agree));
        formData.append('disagreeShares', String(shareCounts.disagree));
        formData.append('abstainShares', String(shareCounts.abstain));
        formData.append('reason', reason);
        formData.append('file', file);

        console.log('제출:', Object.fromEntries(formData.entries()));
        alert('제출되었습니다.');
    };



    return (
        <div className="disagreement-container">

            <h2>불통일의결권 행사 서류 제출</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>총회 선택 *</label>
                    <select
                        value={selectedMeetingTitle}
                        onChange={(e) => setSelectedMeetingTitle(e.target.value)}
                    >
                        <option value="">총회를 선택해주세요</option>
                        {meetings.map((m: Meeting) => (
                            <option key={m.meetingId} value={m.title}>
                                {m.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-row">
                    <label>안건 선택 *</label>
                    <select value={selectedAgendaId} onChange={(e) => setSelectedAgendaId(Number(e.target.value))} required>
                        <option value="">안건을 선택해주세요</option>
                        {agendaOptions.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-row">
                    <label>의결권자 성명</label>
                    <input type="text" value="홍길동" readOnly />
                </div>

                <div className="form-row">
                    <label>주민등록번호</label>
                    <input type="text" value="123456-1234567" readOnly />
                </div>

                <div className="form-row">
                    <label>주소</label>
                    <input type="text" value="서울특별시 강남구 테헤란로 123" readOnly />
                </div>

                {/* 찬성 */}
                <div className="vote-input-row">
                    <div className="label-group">
                        <span className="label">찬성</span>
                    </div>
                    <div className="input-group">
                        <span className="icon">✏️</span>
                        <input
                            type="number"
                            value={shareCounts.agree}
                            onChange={(e) =>
                                setShareCounts({ ...shareCounts, agree: +e.target.value })
                            }
                        />
                        <span className="unit">주</span>
                    </div>
                </div>

                {/* 반대 */}
                <div className="vote-input-row">
                    <div className="label-group">
                        <span className="label">반대</span>
                    </div>
                    <div className="input-group">
                        <span className="icon">✏️</span>
                        <input
                            type="number"
                            value={shareCounts.disagree}
                            onChange={(e) =>
                                setShareCounts({ ...shareCounts, disagree: +e.target.value })
                            }
                        />
                        <span className="unit">주</span>
                    </div>
                </div>

                {/* 기권 */}
                <div className="vote-input-row">
                    <div className="label-group">
                        <span className="label">기권</span>
                    </div>
                    <div className="input-group">
                        <span className="icon">✏️</span>
                        <input
                            type="number"
                            value={shareCounts.abstain}
                            onChange={(e) =>
                                setShareCounts({ ...shareCounts, abstain: +e.target.value })
                            }
                        />
                        <span className="unit">주</span>
                    </div>
                </div>


                <div className="form-row">
                    <label>불통일 사유</label>
                    <select value={reason} onChange={(e) => setReason(e.target.value)} required>
                        <option value="">사유를 선택해주세요</option>
                        <option value="다른 의견">일부 주식에 대한 다른 의견</option>
                        <option value="위임 사유">위임자간 의견 불일치</option>
                    </select>
                </div>

                <div className="form-row">
                    <label>서류 업로드</label>
                    <input type="file" accept=".pdf,.docx,.jpg" onChange={handleFileChange} />
                    {file && <p>업로드된 파일: {file.name}</p>}
                </div>

                <button type="submit" className="submit-button">서류 제출</button>
            </form>
        </div>
    );
};

export default DisagreementPage;
