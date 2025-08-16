import React, { useState } from 'react';
import '../../styles/CreateMeeting.css';
import '../../styles/AgendaItem.css';
import { useCreateMeeting } from '../../hooks/useCreateMeeting';
import { useAuth } from '../../contexts/AuthContext';
import { useCreateAgenda } from '../../hooks/useCreateAgenda';
import { useNavigate } from 'react-router-dom';
import { postAdditionalDocument } from '../../api/additionalDocument';
import axiosInstance from '../../hooks/axiosInstance';

type Agenda = {
    title: string;
    description: string;
    type: string; // '보통결의' | '특별결의'
};

type UploadedFile = {
    fileName: string;
    filePath: string;
};

const UPLOAD_ENDPOINT = '/v1/file/upload'; // ✅ 스웨거 경로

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

    const { createMeeting, loading } = useCreateMeeting();
    const { user } = useAuth();
    const { createAgenda } = useCreateAgenda();

    const [agendas, setAgendas] = useState<Agenda[]>([{ title: '', description: '', type: '' }]);

    const isOffline = meeting.mode === 'offline';
    const navigate = useNavigate();

    const handleGoBack = () => navigate(-1);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const target = e.target as HTMLInputElement;
        const { name, value, type, checked } = target;
        setMeeting((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleAgendaChange = (idx: number, field: keyof Agenda, value: string) => {
        setAgendas((prev) => {
            const next = [...prev];
            next[idx] = { ...next[idx], [field]: value };
            return next;
        });
    };

    const addAgenda = () => setAgendas((prev) => [...prev, { title: '', description: '', type: '' }]);
    const removeAgenda = (idx: number) => setAgendas((prev) => prev.filter((_, i) => i !== idx));

    // ─────────────────────────────────────────
    // 파일 업로드 상태 (axios 사용)
    // ─────────────────────────────────────────
    const [files, setFiles] = useState<File[]>([]);
    const [progressMap, setProgressMap] = useState<Record<string, number>>({});
    const MAX_FILES = 10;
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
    const MAX_TOTAL_SIZE = 200 * 1024 * 1024; // 200MB

    const addFiles = (incoming: FileList | File[]) => {
        const list = Array.from(incoming);
        const next = [...files];

        for (const f of list) {
            if (next.length >= MAX_FILES) break;
            if (f.size > MAX_FILE_SIZE) {
                alert(`'${f.name}'은(는) 파일 최대 용량(50MB)을 초과했어요.`);
                continue;
            }
            next.push(f);
        }

        const total = next.reduce((acc, f) => acc + f.size, 0);
        if (total > MAX_TOTAL_SIZE) {
            alert('총 업로드 용량이 200MB를 초과했습니다.');
            return;
        }
        setFiles(next);
    };

    const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        addFiles(e.target.files);
        e.target.value = '';
    };

    const onDropFiles = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
    };

    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

    const removeFileAt = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

    // ✅ 업로드 1개 (키: 진행률 표시용)
    const uploadOneFile = async (file: File, key: string): Promise<UploadedFile> => {
        const form = new FormData();
        form.append('file', file); // ← 스웨거에 맞춰 키 이름은 'file' 단일

        const { data } = await axiosInstance.post<UploadedFile>(UPLOAD_ENDPOINT, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (e) => {
                if (!e.total) return;
                const pct = Math.round((e.loaded / e.total) * 100);
                setProgressMap((prev) => ({ ...prev, [key]: pct }));
            },
        });

        // data: { fileName, filePath }
        return data;
    };

    // ✅ 다중 파일 업로드 (동시에 실행)
    const uploadAllFiles = async (): Promise<UploadedFile[]> => {
        if (files.length === 0) return [];
        const jobs = files.map((file, i) => {
            const key = `${file.name}-${file.size}-${i}`;
            return uploadOneFile(file, key);
        });
        return Promise.all(jobs);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert('로그인이 필요합니다.');
            return;
        }

        const datetime = new Date(`${meeting.date}T${meeting.time}`);

        try {
            // ① 파일 먼저 업로드 (S3)
            const uploaded: UploadedFile[] = await uploadAllFiles(); // [{fileName, filePath}, ...]

            // ② 총회 생성
            const payload = {
                title: meeting.title,
                companyName: meeting.companyName,
                description: meeting.description,
                isOffline,
                location: meeting.location,
                isPublic: meeting.isPublic,
                status: '예정',
                totalStocks: 0,
                videoUrl: '',
                hostId: (user as any).id,
                datetime: datetime.toISOString(),
                // 아래 두 줄은 백엔드 스키마에 맞게 유지/제거
                attachments: uploaded,                 // 메타 전체가 필요하면 사용
                filePaths: uploaded.map(u => u.filePath),
            };

            const created = await createMeeting(payload as any);
            const meetingId = (created as any).id;

            // ③ 업로드했던 파일들을 "추가 서류"로 백엔드에 등록
            if (uploaded.length > 0) {
                const memberId = (user as any).id; // AuthContext의 user.id
                await Promise.all(
                    uploaded.map(u =>
                        postAdditionalDocument({
                            meetingId,
                            memberId,
                            fileName: u.fileName,
                            filePath: u.filePath,
                        })
                    )
                );
            }

            // ④ 안건 생성
            for (const agenda of agendas) {
                await createAgenda({
                    meetingId,
                    title: agenda.title,
                    description: agenda.description,
                    type: agenda.type,
                    issuedStocks: 0,
                } as any);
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

    const canSubmit =
        !!meeting.title &&
        !!meeting.companyName &&
        !!meeting.date &&
        !!meeting.time &&
        !!meeting.mode &&
        !!meeting.location;

    return (
        <>
            <div className="meeting-title">
                <h2>총회 생성</h2>
                <div className="subtext">필수 항목을 입력하면 하단 버튼이 활성화됩니다.</div>
            </div>

            <div className="meeting-container">
                <form onSubmit={handleSubmit}>
                    {/* 기본 정보 */}
                    <div className="section-card">
                        <div className="section-title">기본 정보</div>
                        <div className="grid-2">
                            <div className="form-row">
                                <label>총회명 *</label>
                                <input type="text" name="title" value={meeting.title} onChange={handleChange} required />
                            </div>
                            <div className="form-row">
                                <label>회사명 *</label>
                                <input type="text" name="companyName" value={meeting.companyName} onChange={handleChange} required />
                            </div>
                        </div>
                    </div>

                    {/* 일정 */}
                    <div className="section-card">
                        <div className="section-title">일정</div>
                        <div className="grid-2">
                            <div className="form-row">
                                <label>총회 날짜 *</label>
                                <input type="date" name="date" value={meeting.date} onChange={handleChange} required />
                            </div>
                            <div className="form-row">
                                <label>총회 시간 *</label>
                                <input type="time" name="time" value={meeting.time} onChange={handleChange} required />
                            </div>
                        </div>
                    </div>

                    {/* 진행/공개/장소 */}
                    <div className="section-card">
                        <div className="section-title">진행 및 공개 설정</div>
                        <div className="grid-2">
                            <div className="form-row">
                                <label>진행 방식 *</label>
                                <select name="mode" value={meeting.mode} onChange={handleChange} required>
                                    <option value="">방식 선택</option>
                                    <option value="offline">오프라인</option>
                                    <option value="online">온라인</option>
                                </select>
                                <div className="help"></div>
                            </div>
                            <div className="form-row">
                                <label>장소 *</label>
                                <input
                                    type="text"
                                    name="location"
                                    value={meeting.location}
                                    onChange={handleChange}
                                    required
                                    placeholder="장소를 입력하세요"
                                />
                            </div>
                        </div>

                        <div className="form-row" style={{ marginTop: 10 }}>
                            <label className="checkbox">
                                <input type="checkbox" name="isPublic" checked={meeting.isPublic} onChange={handleChange} />
                                공개 총회 (누구나 시청 가능)
                            </label>
                        </div>
                    </div>

                    {/* 설명 */}
                    <div className="section-card">
                        <div className="section-title">설명</div>
                        <div className="form-row">
                            <label>총회 설명</label>
                            <textarea
                                className="form-input"
                                name="description"
                                value={meeting.description}
                                onChange={handleChange}
                                placeholder="총회의 목적, 주요 내용 등을 입력하세요"
                            />
                        </div>
                    </div>

                    {/* 관련 서류 업로드 */}
                    <div className="section-card">
                        <div className="section-title">관련 서류 업로드</div>

                        <div
                            className="upload-dropzone"
                            onDrop={onDropFiles}
                            onDragOver={onDragOver}
                            role="button"
                            aria-label="파일 드롭존"
                            tabIndex={0}
                        >
                            <div className="upload-instructions">
                                총회 식순, 재무제표, 감사보고서, 의안 설명자료 등을 올려주세요.
                                <br />
                                허용: PDF, DOCX, XLSX, PPTX, JPG/PNG, ZIP (최대 {MAX_FILES}개, 파일당 50MB, 총 200MB)
                            </div>

                            <label className="upload-button">
                                파일 선택
                                <input
                                    type="file"
                                    multiple
                                    onChange={onPickFiles}
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.zip"
                                    style={{ display: 'none' }}
                                />
                            </label>
                        </div>

                        {files.length > 0 && (
                            <ul className="file-list">
                                {files.map((f, i) => {
                                    const key = `${f.name}-${f.size}-${i}`;
                                    const pct = progressMap[key] ?? 0;
                                    return (
                                        <li key={key} className="file-item">
                                            <div className="file-meta">
                                                <span className="file-name">{f.name}</span>
                                                <span className="file-size">{(f.size / (1024 * 1024)).toFixed(1)} MB</span>
                                            </div>
                                            {pct > 0 && pct < 100 && (
                                                <div className="file-progress">
                                                    <div className="file-progress-bar" style={{ width: `${pct}%` }} />
                                                </div>
                                            )}
                                            <button type="button" className="icon-btn" onClick={() => removeFileAt(i)}>
                                                삭제
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    {/* 안건 */}
                    <div className="section-card">
                        <div className="section-title">안건 등록</div>

                        <div className="agenda-plain-list">
                            {agendas.map((agenda, idx) => (
                                <div key={idx} className="agenda-plain-item">
                                    <div className="agenda-inline-head">
                                        <span className="agenda-pill">안건 {idx + 1}</span>
                                        {agendas.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeAgenda(idx)}
                                                className="icon-btn"
                                                aria-label="안건 삭제"
                                            >
                                                삭제
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid-2">
                                        <div className="form-row">
                                            <label>안건 제목</label>
                                            <input
                                                type="text"
                                                value={agenda.title}
                                                onChange={(e) => handleAgendaChange(idx, 'title', e.target.value)}
                                                placeholder="예: 제55기 재무제표 승인"
                                            />
                                        </div>

                                        <div className="form-row">
                                            <label>안건 유형 *</label>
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
                                    </div>

                                    <div className="form-row3">
                                        <label>안건 내용</label>
                                        <textarea
                                            className="form-input"
                                            placeholder="안건에 대한 상세 설명"
                                            value={agenda.description}
                                            onChange={(e) => handleAgendaChange(idx, 'description', e.target.value)}
                                        />
                                    </div>
                                </div>
                            ))}

                            <button className="create2" type="button" onClick={addAgenda}>
                                + 안건 추가
                            </button>
                        </div>
                    </div>

                    {/* CTA: 스티키 영역 */}
                    <div
                        className="form-row2 sticky"
                        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}
                    >
                        <button type="button" className="back-button" onClick={handleGoBack}>
                            뒤로 가기
                        </button>
                        <button type="submit" className="submit-button" disabled={loading || !canSubmit}>
                            {loading ? '처리 중...' : '총회 생성'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default CreateMeeting;
