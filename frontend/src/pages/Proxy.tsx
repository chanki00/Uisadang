import React, { useState } from 'react';
import '../styles/Proxy.css';
import { useUpcomingMeetings } from '../hooks/useUpcomingMeetings';
import { Meeting } from '../types/Meeting';

const Proxy: React.FC = () => {
    const { meetings, loading: meetingsLoading } = useUpcomingMeetings();
    const [selectedMeetingTitle, setSelectedMeetingTitle] = useState('');
    const [agenda, setAgenda] = useState('');
    const [proxyName, setProxyName] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [phone, setPhone] = useState('');
    const [proxyId] = useState(() => `PID-${Date.now()}`);
    const [file, setFile] = useState<File | null>(null);
    const [agree, setAgree] = useState(false);

    // 생년월일 자동 포맷 (YYYY/MM/DD)
    const handleBirthDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/[^\d]/g, '');
        if (value.length > 8) value = value.slice(0, 8);
        if (value.length > 6) value = `${value.slice(0, 4)}/${value.slice(4, 6)}/${value.slice(6)}`;
        else if (value.length > 4) value = `${value.slice(0, 4)}/${value.slice(4)}`;
        setBirthDate(value);
    };

    // 전화번호 자동 포맷 (010-XXXX-XXXX)
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/[^\d]/g, '');
        if (value.length > 11) value = value.slice(0, 11);
        if (value.length > 7) value = `${value.slice(0, 3)}-${value.slice(3, 7)}-${value.slice(7)}`;
        else if (value.length > 3) value = `${value.slice(0, 3)}-${value.slice(3)}`;
        setPhone(value);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedMeetingTitle || !agenda || !proxyName || !birthDate || !phone || !file || !agree) {
            alert('모든 항목을 입력하고 동의해주세요.');
            return;
        }

        const selectedMeeting = meetings.find(m => m.title === selectedMeetingTitle);
        if (!selectedMeeting) {
            alert('총회 정보가 올바르지 않습니다.');
            return;
        }

        // 제출용 포맷 정리
        const cleanBirthDate = birthDate.replace(/[^\d]/g, ''); // YYYYMMDD
        const cleanPhone = phone.replace(/[^\d]/g, ''); // 01000000000

        const formData = new FormData();
        formData.append('meetingId', String(selectedMeeting.meetingId));
        formData.append('agenda', agenda);
        formData.append('proxyName', proxyName);
        formData.append('birthDate', cleanBirthDate);
        formData.append('phone', cleanPhone);
        formData.append('proxyId', proxyId);
        formData.append('file', file);

        console.log('제출 데이터:', Object.fromEntries(formData.entries()));
        alert('전자 위임장이 제출되었습니다.');
    };

    return (
        <div className="disagreement-container">
            <h2>전자 위임장 등록</h2>

            <div className="info-box">
                <p>
                    전자 위임장을 제출하면 주주의 의결권을 대리인에게 위임하여 행사할 수 있습니다.<br />
                    총회 및 안건을 선택하고 대리인의 정보와 위임장을 첨부해주세요.
                </p>
                <p>
                    모든 항목을 정확히 입력하고 관련 서류를 파일로 업로드한 후 제출해주세요.
                </p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>총회 선택 *</label>
                    <select
                        value={selectedMeetingTitle}
                        onChange={(e) => setSelectedMeetingTitle(e.target.value)}
                        required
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
                    <select value={agenda} onChange={(e) => setAgenda(e.target.value)} required>
                        <option value="">안건을 선택해주세요</option>
                        <option value="제1호 안건">제1호 안건</option>
                    </select>
                </div>

                <div className="form-section">
                    <h3>위임자 정보 (본인)</h3>
                    <div className="principal-info-box">
                        <div className="info-item">
                            <span className="info-label">성명</span>
                            <span className="info-value">김주주</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">주민등록번호</span>
                            <span className="info-value">850315-1******</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">보유 주식 수</span>
                            <span className="info-value">1,250주</span>
                        </div>
                    </div>
                </div>

                <div className="form-row">
                    <label>대리인 성명 *</label>
                    <input
                        type="text"
                        placeholder="대리인 성명을 입력하세요"
                        value={proxyName}
                        onChange={(e) => setProxyName(e.target.value)}
                        required
                    />
                </div>

                <div className="form-row">
                    <label>생년월일 *</label>
                    <input
                        type="text"
                        placeholder="YYYY/MM/DD"
                        value={birthDate}
                        onChange={handleBirthDateChange}
                        required
                    />
                </div>

                <div className="form-row">
                    <label>연락처 *</label>
                    <input
                        type="text"
                        placeholder="010-0000-0000"
                        value={phone}
                        onChange={handlePhoneChange}
                        required
                    />
                </div>

                <div className="form-row">
                    <label>위임장 ID</label>
                    <input type="text" value={proxyId} readOnly />
                </div>

                <div className="form-row">
                    <label>전자 위임장 파일 업로드</label>
                    <div
                        className={`upload-drop-zone ${file ? 'uploaded' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                setFile(e.dataTransfer.files[0]);
                            }
                        }}
                        onClick={() => document.getElementById('proxy-file')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드<br />
                            <small>지원 형식: PDF, JPG, DOCX (최대 10MB)</small>
                        </p>
                        <input
                            id="proxy-file"
                            type="file"
                            accept=".pdf,.jpg,.docx"
                            style={{ display: 'none' }}
                            onChange={(e) => e.target.files && setFile(e.target.files[0])}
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
                    <label>
                        <input
                            type="checkbox"
                            checked={agree}
                            onChange={(e) => setAgree(e.target.checked)}
                        />{' '}
                        전자 위임장 등록 및 대리 의결권 행사에 동의합니다.
                    </label>
                </div>

                <button type="submit" className="submit-button">서류 제출</button>
            </form>
        </div>
    );
};

export default Proxy;
