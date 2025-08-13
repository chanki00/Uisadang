// src/pages/.../CreateMeeting.tsx
import React, { useState } from 'react';
import '../../styles/CreateMeeting.css';
import { useCreateMeeting } from '../../hooks/useCreateMeeting';
import { useAuth } from '../../contexts/AuthContext';
import { useCreateAgenda } from '../../hooks/useCreateAgenda';
import { useUploadFile } from '../../hooks/useUploadFile';
import { useNavigate } from 'react-router-dom';
import type { CreateMeetingRequest } from '../../types/MeetingRequest';

const CreateMeeting: React.FC = () => {
    const [meeting, setMeeting] = useState({
        title: '',
        companyName: '',
        date: '',
        time: '',
        location: '',
        status: '',
        description: '',
        isPublic: false,
        mode: '',
    });

    const [agendas, setAgendas] = useState([{ title: '', description: '', type: '' }]);

    // 파일 업로드 상태
    const [attachment, setAttachment] = useState<File | null>(null);
    const [uploadedMeta, setUploadedMeta] = useState<{ fileName: string; filePath: string } | null>(null);

    const { createMeeting, loading } = useCreateMeeting();
    const { user } = useAuth();
    const { createAgenda } = useCreateAgenda();
    const { uploadFile, uploading } = useUploadFile();

    const isOffline = meeting.mode === 'offline';
    const navigate = useNavigate();

    const handleGoBack = () => navigate(-1);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const target = e.target as HTMLInputElement;
        const { name, value, type, checked } = target;
        setMeeting(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleAgendaChange = (
        idx: number,
        field: 'title' | 'description' | 'type',
        value: string
    ) => {
        const next = [...agendas];
        next[idx][field] = value;
        setAgendas(next);
    };

    const addAgenda = () => setAgendas(prev => [...prev, { title: '', description: '', type: '' }]);
    const removeAgenda = (idx: number) => setAgendas(prev => prev.filter((_, i) => i !== idx));

    // 파일 선택 시 즉시 업로드
    const onSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0] ?? null;
        setAttachment(f);
        setUploadedMeta(null);

        if (!f) return;
        try {
            const meta = await uploadFile(f); // { fileName, filePath }
            setUploadedMeta(meta);
        } catch (err) {
            alert('파일 업로드에 실패했습니다.');
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert('로그인이 필요합니다.');
            return;
        }

        // 업로드 파일 선택했는데 업로드 메타가 아직 없으면 차단
        if (attachment && !uploadedMeta) {
            alert('파일 업로드가 끝나지 않았습니다. 잠시 후 다시 시도하세요.');
            return;
        }

        const datetime = new Date(`${meeting.date}T${meeting.time}`);

        // MeetingRequest 스펙에 맞춰 기본 payload 구성
        const payload: CreateMeetingRequest = {
            title: meeting.title,
            companyName: meeting.companyName,
            description: meeting.description,
            isOffline,
            location: meeting.location,
            isPublic: meeting.isPublic,
            status: '예정',
            totalStocks: 0,
            videoUrl: '',
            hostId: user.id,
            datetime: datetime.toISOString(),
        };

        // 백엔드가 회의 생성 시 파일 경로도 같이 받는 스펙이라면(키 이름 불명확 시 둘 다 포함)
        if (uploadedMeta?.fileName && uploadedMeta?.filePath) {
            (payload as any).fileName = uploadedMeta.fileName; // 카멜 케이스
            (payload as any).filePath = uploadedMeta.filePath;
            (payload as any).filename = uploadedMeta.fileName; // 로워케이스 호환
            (payload as any).filepath = uploadedMeta.filePath;
        }

        try {
            // 1) 총회 생성
            const created = await createMeeting(payload as CreateMeetingRequest);
            const meetingId = created.id;

            // 2) 안건 생성
            for (const agenda of agendas) {
                await createAgenda({
                    meetingId,
                    title: agenda.title,
                    description: agenda.description,
                    type: agenda.type,
                    issuedStocks: 0,
                });
            }

            alert('총회가 성공적으로 생성되었습니다!');
            navigate('/scheduleListregister', {
                state: { meetingId, meetingTitle: payload.title },
            });
        } catch (err) {
            console.error(err);
            alert('총회 생성 중 오류가 발생했습니다.');
        }
    };

    return (
        <div className="meeting-container">
            <h2>총회 생성</h2>

            <div className="info-box">총회의 주요 정보를 입력해 주세요.</div>

            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>총회명 *</label>
                    <input type="text" name="title" value={meeting.title} onChange={handleChange} required />
                </div>

                <div className="form-row">
                    <label>회사명 *</label>
                    <input type="text" name="companyName" value={meeting.companyName} onChange={handleChange} required />
                </div>

                <div className="form-date">
                    <div className="form-row">
                        <label>총회 날짜 *</label>
                        <input type="date" name="date" value={meeting.date} onChange={handleChange} required />
                    </div>

                    <div className="form-row">
                        <label>총회 시간 *</label>
                        <input type="time" name="time" value={meeting.time} onChange={handleChange} required />
                    </div>
                </div>

                <div className="form-row">
                    <label>장소</label>
                    <input type="text" name="location" value={meeting.location} onChange={handleChange} required />
                </div>

                <div className="form-row">
                    <label>진행 방식</label>
                    <select name="mode" value={meeting.mode} onChange={handleChange} required>
                        <option value="">방식 선택</option>
                        <option value="offline">오프라인</option>
                        <option value="online">온라인</option>
                    </select>
                </div>

                <div className="form-row">
                    <label>총회 설명</label>
                    <textarea
                        name="description"
                        value={meeting.description}
                        onChange={handleChange}
                        placeholder="총회의 목적, 주요 내용 등을 입력하세요"
                    />
                </div>

                {/* 관련 서류 업로드 */}
                <div className="form-row">
                    <label>관련 서류 업로드 (총회 식순, 재무제표 등)</label>
                    <input type="file" onChange={onSelectFile} />
                    {uploading && <small>업로드 중...</small>}
                    {uploadedMeta && <small>업로드 완료: {uploadedMeta.fileName}</small>}
                </div>

                <div className="form-row">
                    <h3>안건 등록</h3>
                    {agendas.map((agenda, idx) => (
                        <div key={idx} className="agenda-item">
                            <div className="agenda-header">
                                <span className="agenda-label">안건 {idx + 1}</span>
                                {agendas.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeAgenda(idx)}
                                        className="agenda-delete-button"
                                    >
                                        X
                                    </button>
                                )}
                            </div>

                            <div className="form-row">
                                <label>안건 제목</label>
                                <input
                                    type="text"
                                    value={agenda.title}
                                    onChange={(e) => handleAgendaChange(idx, 'title', e.target.value)}
                                />
                            </div>

                            <div className="form-row">
                                <label>안건 유형</label>
                                <select
                                    value={agenda.type}
                                    onChange={(e) => handleAgendaChange(idx, 'type', e.target.value)}
                                    required
                                >
                                    <option value="">유형 선택</option>
                                    <option value="보통결의">보통결의</option>
                                    <option value="특별결의">특별결의</option>
                                </select>
                            </div>

                            <div className="form-row">
                                <label>안건 내용</label>
                                <textarea
                                    placeholder="안건에 대한 상세 설명"
                                    value={agenda.description}
                                    onChange={(e) => handleAgendaChange(idx, 'description', e.target.value)}
                                    style={{ resize: 'none' }}
                                />
                            </div>
                        </div>
                    ))}

                    <button className="create" type="button" onClick={addAgenda}>
                        + 안건 추가
                    </button>
                </div>

                <div className="form-row">
                    <label className="checkbox">
                        <input
                            type="checkbox"
                            name="isPublic"
                            checked={meeting.isPublic}
                            onChange={handleChange}
                        />
                        공개 총회 (누구나 시청 가능)
                    </label>
                </div>

                <div className="form-row2">
                    <button type="button" className="back-button" onClick={handleGoBack}>
                        뒤로 가기
                    </button>
                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading || uploading}
                    >
                        {loading || uploading ? '처리 중...' : '총회 생성'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateMeeting;
