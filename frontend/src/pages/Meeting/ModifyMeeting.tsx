import React, {useEffect, useState} from 'react';
import '../../styles/CreateMeeting.css';
import {useNavigate, useParams} from 'react-router-dom';
import {useAuth} from '../../contexts/AuthContext';
import {useModifyMeeting} from '../../hooks/useModifyMeeting';
import {useModifyAgenda} from '../../hooks/useModifyAgenda';
import {useCreateAgenda} from '../../hooks/useCreateAgenda';
import axiosInstance from '../../hooks/axiosInstance';

interface Agenda {
    id?: number;
    title: string;
    description: string;
    type: string;
}

const ModifyMeeting = () => {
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
        file: null as File | null,
    });

    const {id} = useParams<{ id: string }>();
    const [agendas, setAgendas] = useState<Agenda[]>([
        {title: '', description: '', type: ''},
    ]);
    const {user} = useAuth();
    const {modifyMeeting} = useModifyMeeting();
    const {modifyAgenda} = useModifyAgenda();
    const {createAgenda} = useCreateAgenda();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMeetingDetails = async () => {
            if (!id) return;
            try {
                const meetingRes = await axiosInstance.get(`/v1/meeting/${id}`);
                const agendaRes = await axiosInstance.get(`/v1/agenda/meeting/${id}`);

                const [datePart, timePart] = meetingRes.data.datetime.split('T');
                const time = timePart?.slice(0, 5) || '';

                setMeeting({
                    title: meetingRes.data.title,
                    companyName: meetingRes.data.companyName,
                    date: datePart,
                    time: time,
                    location: meetingRes.data.location,
                    status: meetingRes.data.status,
                    description: meetingRes.data.description,
                    isPublic: meetingRes.data.isPublic,
                    mode: meetingRes.data.isOffline ? 'offline' : 'online',
                    file: null,
                });

                setAgendas(
                    agendaRes.data.map((a: any) => ({
                        id: a.id,
                        title: a.title,
                        description: a.description,
                        type: a.type,
                    }))
                );
            } catch (error) {
                console.error('총회 불러오기 실패', error);
            }
        };

        fetchMeetingDetails();
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const target = e.target as HTMLInputElement;
        const {name, value, type, checked} = target;
        setMeeting(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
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

        if (!user) {
            alert('로그인이 필요합니다.');
            return;
        }

        const datetime = new Date(`${meeting.date}T${meeting.time}`);

        const payload = {
            title: meeting.title,
            companyName: meeting.companyName,
            description: meeting.description,
            isOffline: meeting.mode === 'offline',
            location: meeting.location,
            isPublic: meeting.isPublic,
            status: '예정',
            totalStocks: 0,
            videoUrl: '',
            hostId: user.id,
            datetime: datetime.toISOString(),
        };

        try {
            // 총회 수정 요청
            await modifyMeeting(Number(id), payload);


            // 안건 수정 또는 생성 요청
            for (const agenda of agendas) {
                if (agenda.id) {
                    await modifyAgenda({
                        id: agenda.id,
                        meetingId: Number(id),
                        title: agenda.title,
                        description: agenda.description,
                        type: agenda.type,
                        totalStocks: 0,
                    });
                } else {
                    await createAgenda({
                        meetingId: Number(id),
                        title: agenda.title,
                        description: agenda.description,
                        type: agenda.type,
                        issuedStocks: 0,
                    });
                }
            }

            alert('총회가 성공적으로 수정되었습니다');
            navigate(`/Schedule/${id}`);
        } catch (err) {
            alert('총회 수정 중 오류가 발생했습니다.');
        }
    };

    return (
        <div className="meeting-container">
            <h2>총회 수정</h2>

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
                                    <button type="button" onClick={() => removeAgenda(idx)}
                                            className="agenda-delete-button">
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
                                    style={{resize: 'none'}}
                                />
                            </div>
                        </div>
                    ))}
                    <button className="create" type="button" onClick={addAgenda}>+ 안건 추가</button>
                </div>

                <div className="form-row">
                    <button type="submit" className="submit-button">총회 수정</button>
                </div>
            </form>
        </div>
    );
};

export default ModifyMeeting;
