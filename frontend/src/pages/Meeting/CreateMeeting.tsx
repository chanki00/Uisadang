import React, {useState} from 'react';
import '../../styles/CreateMeeting.css';
import '../../styles/AgendaItem.css';
import {useCreateMeeting} from '../../hooks/useCreateMeeting';
import {useAuth} from '../../contexts/AuthContext';
import {useCreateAgenda} from '../../hooks/useCreateAgenda';
import {useNavigate} from 'react-router-dom';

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

    const {createMeeting, loading} = useCreateMeeting();
    const {user} = useAuth();
    const {createAgenda} = useCreateAgenda();

    const [agendas, setAgendas] = useState([{title: '', description: '', type: ''}]);

    const isOffline = meeting.mode === 'offline';
    const navigate = useNavigate();

    const handleGoBack = () => navigate(-1);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const target = e.target as HTMLInputElement;
        const {name, value, type, checked} = target;
        setMeeting((prev) => ({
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

    const addAgenda = () => setAgendas((prev) => [...prev, {title: '', description: '', type: ''}]);
    const removeAgenda = (idx: number) => setAgendas((prev) => prev.filter((_, i) => i !== idx));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert('로그인이 필요합니다.');
            return;
        }

        const datetime = new Date(`${meeting.date}T${meeting.time}`);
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
            hostId: (user as any).id, // 프로젝트 타입에 맞게 캐스팅
            datetime: datetime.toISOString(),
        };

        try {
            // 1) 총회 생성
            const created = await createMeeting(payload as any);
            const meetingId = (created as any).id;

            // 2) 안건 생성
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
                state: {meetingId, meetingTitle: payload.title},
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
                                <input
                                    type="text"
                                    name="title"
                                    value={meeting.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-row">
                                <label>회사명 *</label>
                                <input
                                    type="text"
                                    name="companyName"
                                    value={meeting.companyName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* 일정 */}
                    <div className="section-card">
                        <div className="section-title">일정</div>
                        <div className="grid-2">
                            <div className="form-row">
                                <label>총회 날짜 *</label>
                                <input type="date" name="date" value={meeting.date} onChange={handleChange} required/>
                            </div>
                            <div className="form-row">
                                <label>총회 시간 *</label>
                                <input type="time" name="time" value={meeting.time} onChange={handleChange} required/>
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
                                <label>장소</label>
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

                        <div className="form-row" style={{marginTop: 10}}>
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

                    {/* 안건 */}
                    <div className="section-card">
                        <div className="section-title">안건 등록</div>

                        <div className="agenda-plain-list">
                            {agendas.map((agenda, idx) => (
                                <div key={idx} className="agenda-plain-item">

                                    {/* ✅ 배지형 헤더 */}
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
                    <div className="form-row2 sticky"
                         style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12}}>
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
