import React, {useState} from 'react';
import '../../styles/CreateMeeting.css';
import {useCreateMeeting} from '../../hooks/useCreateMeeting';
import axios from "axios";
import {useAuth} from '../../contexts/AuthContext';
import {useCreateAgenda} from '../../hooks/useCreateAgenda';
import {useNavigate} from 'react-router-dom';
import { useUploadFile, UploadResponse } from '../../hooks/useUploadFile';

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

    const {createMeeting, loading, error} = useCreateMeeting();

    const {user, isLoggedIn} = useAuth();

    const {createAgenda} = useCreateAgenda();

    const [agendas, setAgendas] = useState([{title: '', description: '', type: ''}]);

    const [file, setFile] = useState<File | null>(null);
    const [uploadedMeta, setUploadedMeta] = useState<UploadResponse | null>(null);
    const { uploadFile, uploading: isUploading } = useUploadFile();

    const [csvFile, setCsvFile] = useState<File | null>(null);

    const isOffline = meeting.mode === 'offline';

    const navigate = useNavigate();

    const handleGoBack = () => {
        navigate(-1);
    };


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const target = e.target as HTMLInputElement;
        const {name, value, type, checked} = target;
        setMeeting(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0] ?? null;
        if (!f) return;
        if (f.size > 10 * 1024 * 1024) {
            alert('파일 최대 크기는 10MB 입니다.');
            e.currentTarget.value = '';
            return;
        }
        setFile(f);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const f = e.dataTransfer.files?.[0] ?? null;
        if (!f) return;
        if (f.size > 10 * 1024 * 1024) {
            alert('파일 최대 크기는 10MB 입니다.');
            return;
        }
        setFile(f);
    };


    const handleAgendaChange = (idx: number, field: 'title' | 'description' | 'type', value: string) => {
        const newAgendas = [...agendas];
        newAgendas[idx][field] = value;
        setAgendas(newAgendas);
    };

    const addAgenda = () => setAgendas([...agendas, {title: '', description: '', type: ''}]);

    const removeAgenda = (idx: number) => setAgendas(agendas.filter((_, i) => i !== idx));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) { alert('로그인이 필요합니다.'); return; }

        const datetime = new Date(`${meeting.date}T${meeting.time}`);

        const payload = {
            title: meeting.title,
            companyName: meeting.companyName,
            description: meeting.description,
            isOffline,
            location: meeting.location,
            isPublic: meeting.isPublic,
            status: "예정",
            totalStocks: 0,
            videoUrl: '',
            hostId: user.id,
            datetime: datetime.toISOString(),
        };

        try {
            // 1) 파일 있으면 먼저 업로드
            let uploaded: UploadResponse | null = null;
            if (file) {
                uploaded = await uploadFile(file);
                setUploadedMeta(uploaded);
                // 필요 시 payload에 업로드 경로 포함(백엔드 필드명과 합의 필요)
                // payload.attachmentPath = uploaded.filePath;
            }

            // 2) 총회 생성
            const created = await createMeeting(payload);
            const meetingId = created.id;

            // 3) 안건 생성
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

            <div className="info-box">
                총회의 주요 정보를 입력하고, 필요한 서류를 첨부해 주세요.<br/>
                <strong>총회 식순, 재무제표 등</strong>을 업로드하세요.
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>총회명 *</label>
                    <input type="text" name="title" value={meeting.title} onChange={handleChange} required/>
                </div>

                <div className="form-row">
                    <label>회사명 *</label>
                    <input type="text" name="companyName" value={meeting.companyName} onChange={handleChange} required/>
                </div>

                <div className="form-date">
                    <div className="form-row">
                        <label>총회 날짜 *</label>
                        <input type="date" name="date" value={meeting.date} onChange={handleChange} required/>
                    </div>

                    <div className="form-row">
                        <label>총회 시간 *</label>
                        <input type="time" name="time" value={meeting.time} onChange={handleChange} required/>
                    </div>
                </div>

                <div className="form-row">
                    <label>장소</label>
                    <input type="text" name="location" value={meeting.location} onChange={handleChange} required/>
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

                <div className="form-row">
                    <label>서류 업로드</label>
                    <div
                        className={`upload-drop-zone ${file ? 'uploaded' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById('file-input')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드<br/>
                            <small>.pdf, .docx, .jpg 파일만 업로드 가능 (최대 10MB)</small>
                        </p>
                        <input
                            id="file-input"
                            type="file"
                            accept=".pdf,.docx,.jpg"
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />
                    </div>

                    {file && (
                        <div className="uploaded-file-row">
                            <p className="uploaded-filename">업로드된 파일: {file.name}</p>
                            <button
                                type="button"
                                className="remove-file-button"
                                onClick={() => setFile(null)}
                            >
                                파일 삭제
                            </button>
                        </div>
                    )}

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
                                <input type="text"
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
                                    style={{resize: 'none'}}
                                />
                            </div>
                        </div>
                    ))}

                    <button className="create" type="button" onClick={addAgenda}>+ 안건 추가</button>
                </div>

                <div className="form-row2">
                    <button type="button" className="back-button" onClick={handleGoBack}>뒤로 가기</button>
                    <button type="submit" className="submit-button" disabled={loading || isUploading}>
                        {loading || isUploading ? '처리 중...' : '총회 생성'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateMeeting;
