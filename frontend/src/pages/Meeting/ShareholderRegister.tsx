import React, { useState } from 'react';
import Papa from 'papaparse';
import '../../styles/ShareholderRegister.css';
import { useUpcomingMeetings } from '../../hooks/useUpcomingMeetings';
import { Meeting } from '../../types/Meeting';


interface Shareholder {
    name: string;
    id: string;
    shares: number;
    proxy: number;
    type: string;
}

const ShareholderRegister: React.FC = () => {
    const { meetings } = useUpcomingMeetings();
    const [selectedMeetingTitle, setSelectedMeetingTitle] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [shareholders, setShareholders] = useState<Shareholder[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith('.csv')) {
            alert('CSV 파일만 업로드 가능합니다.');
            return;
        }

        setFile(file);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: function (results) {
                const raw = results.data as any[];

                const parsed = raw.map(row => ({
                    name: row.name,
                    id: row.id,
                    shares: Number(row.shares),
                    proxy: Number(row.proxy),
                    type: row.type,
                }));

                setShareholders(parsed);
            },
            error: function (err) {
                console.error('CSV 파싱 오류:', err.message);
            }
        });

    };

    const totalProxy = shareholders.reduce((sum, s) => sum + s.proxy, 0);

    return (
        <div className="shareholder-container">
            <h2>주주명부 등록</h2>
            <div className="info-box">
                <p>주주명부를 업로드하면 자동으로 주주 정보를 파싱하고 의결권을 계산합니다.</p>
                <p>파일에는 <strong>이름, 주주번호, 보유 주식 수, 위임권 수 항목</strong>이 포함되어야 합니다.</p>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    console.log('📌 선택한 총회:', selectedMeetingTitle);
                    console.log('🧾 제출된 주주명부:', shareholders);
                    const totalProxy = shareholders.reduce((sum, s) => sum + s.proxy, 0);
                    console.log('🧮 총 위임권 수:', totalProxy);
                    alert('제출되었습니다.');
                }}
            >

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

                {/* 파일 업로드 */}
                <div className="form-row">
                    <label>CSV 파일 업로드</label>
                    <div
                        className={`upload-drop-zone ${file ? 'uploaded' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                handleFileChange({ target: { files: e.dataTransfer.files } } as React.ChangeEvent<HTMLInputElement>);
                            }
                        }}
                        onClick={() => document.getElementById('file-input')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드<br />
                            <small>.csv 파일만 업로드 가능</small>
                        </p>
                        <input
                            id="file-input"
                            type="file"
                            accept=".csv"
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
                                onClick={() => {
                                    setFile(null);
                                    setShareholders([]);
                                }}
                            >
                                파일 삭제
                            </button>
                        </div>
                    )}
                </div>

                {/* 주주 리스트 미리보기 */}
                <div className="form-row">
                    <label>주주 리스트 미리보기</label>
                    <table className="shareholder-table">
                        <thead>
                        <tr>
                            <th>이름</th>
                            <th>주주번호</th>
                            <th>보유 주식 수</th>
                            <th>위임권 수</th>
                            <th>주식종류</th>
                        </tr>
                        </thead>
                        <tbody>
                        {shareholders.slice(0, 10).map((s, idx) => (
                            <tr key={idx}>
                                <td>{s.name}</td>
                                <td>{s.id}</td>
                                <td>{s.shares.toLocaleString()}</td>
                                <td>{s.proxy.toLocaleString()}</td>
                                <td>{s.type}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    <p>
                        <strong>{shareholders.length}</strong>명 등록됨 / 총 위임권 수: <strong>{totalProxy.toLocaleString()}주</strong>
                    </p>
                </div>

                <div className="form-row2">
                    <p>⚠️ 총회 시작 전까지만 주주명부를 삭제하거나 다시 업로드할 수 있습니다.</p>
                </div>

                <div className="form-row">
                    <button type="submit" className="submit-button">등록 완료</button>
                </div>
            </form>
        </div>
    );
};

export default ShareholderRegister;
