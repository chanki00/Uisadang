import React, {useEffect, useState} from 'react';
import Papa from 'papaparse';
import '../../styles/ShareholderRegister.css';
import {useUpcomingMeetings} from '../../hooks/useUpcomingMeetings';
import {useLocation} from 'react-router-dom';
import {useAuth} from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';

interface Shareholder {
    name: string;   // 주주명
    type: string;   // 주식종류
    shares: number; // 주식수
    id: string;     // 주주번호
}

const ShareholderRegister: React.FC = () => {
    // 다가오는 총회 (원하면 합쳐서 검색대상으로도 사용 가능)
    const {meetings} = useUpcomingMeetings();

    const [file, setFile] = useState<File | null>(null);
    const [shareholders, setShareholders] = useState<Shareholder[]>([]);
    const location = useLocation();
    const {meetingTitle, meetingId} = (location.state || {}) as {
        meetingTitle?: string;
        meetingId?: number;
    };

    const {user} = useAuth();

    const [submitting, setSubmitting] = useState(false);

    type JujuListFileResp = { id: number; meetingId: number; submitterId: number; fileName: string; filePath: string };

// CSV → API 스키마로 매핑
    const toJujuPayload = (s: Shareholder) => ({
        jujuNum: s.id,         // 주주번호
        jujuName: s.name,      // 주주명
        stocks: s.shares,      // 주식수
        stockType: s.type,     // 주식종류 (백엔드가 enum이면 여기서 변환)
    });

    // ===== 총회 검색/선택 상태 =====
    const [myMeetings, setMyMeetings] = useState<any[]>([]);
    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMeetings, setFilteredMeetings] = useState<Array<{ id: number; title: string }>>([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);

    // 내가 만든 총회만 불러오기
    useEffect(() => {
        const fetchMyMeetings = async () => {
            try {
                const res = await axiosInstance.get('/v1/meeting/all');
                const mine = (res.data || []).filter((m: any) => m.hostId === user?.id);
                setMyMeetings(mine);
            } catch (e) {
                console.error('meetings load error:', e);
                setMyMeetings([]);
            }
        };
        if (user?.id) fetchMyMeetings();
    }, [user?.id]);

    // meetingMap 구성
    useEffect(() => {
        const map = (myMeetings || []).reduce<Record<number, string>>((acc, m: any) => {
            acc[m.id] = m.title;
            return acc;
        }, {});
        setMeetingMap(map);
    }, [myMeetings]);

    // 1) 파일 업로드 (filePath / filepath 키 불일치 대응)
    type UploadResp = { fileName: string; filePath?: string; filepath?: string };

    const uploadFile = async (file: File): Promise<{ fileName: string; filePath: string }> => {
        const fd = new FormData();
        fd.append('file', file);
        const { data } = await axiosInstance.post<UploadResp>('/v1/file/upload', fd);
        const filePath = data.filePath ?? data.filepath; // ⬅️ 핵심
        if (!filePath) {
            console.error('upload resp:', data);
            throw new Error('Upload response missing filePath/filepath');
        }
        return { fileName: data.fileName, filePath };
    };

    // 2) 주주명부 파일 정보 생성  — filePath / filepath 둘 다 넣기
    const createJujuListFile = async (args: {
        meetingId: number;
        submitterId: number;
        fileName: string;
        filePath: string; // 업로드에서 받은 값 (대문자 P)
    }) => {
        const body: any = {
            meetingId: args.meetingId,
            submitterId: args.submitterId,
            fileName: args.fileName,
            filePath: args.filePath,   // 문서에 나온 필드
            filepath: args.filePath,   // 혹시 백엔드가 소문자 p를 기대할 수도 있어서 함께 전송
        };

        try {
            console.log('juju-list-file payload:', body);
            const res = await axiosInstance.post('/v1/juju-list-file', body, {
                // 굳이 charset 지정 안 해도 됩니다. (일부 서버에서 파싱 문제 예방)
                headers: { 'Content-Type': 'application/json' },
            });
            return res.data as { id: number; meetingId: number; submitterId: number; fileName: string; filePath: string };
        } catch (e: any) {
            // 서버가 내려준 에러 전문을 최대한 보여주기
            console.error('❌ /v1/juju-list-file error:',
                e?.response?.status,
                e?.response?.data ?? e?.message
            );
            throw e;
        }
    };


// 3) 주주 목록 저장
    const saveShareholders = async (fileId: number, meetingId: number, list: Shareholder[]) => {
        const payload = list.map(toJujuPayload);
        console.log('save shareholders sample:', payload.slice(0, 3));
        await axiosInstance.post(`/v1/juju/file/${fileId}/meeting/${meetingId}`, payload, {
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        });
    };



    // 라우터에서 받은 초기값 프리필 (있으면)
    useEffect(() => {
        if (typeof meetingId === 'number') {
            setSelectedMeetingId(meetingId);
            // meetingMap에 아직 없을 수 있으니 제목도 넣어두기
            if (meetingTitle) setSearchTerm(meetingTitle);
        } else if (meetingTitle) {
            setSearchTerm(meetingTitle);
        }
    }, [meetingId, meetingTitle]);

    // 선택된 총회 제목
    const selectedMeetingTitle = selectedMeetingId ? meetingMap[selectedMeetingId] : '';

    // ===== CSV 업로드/파싱 =====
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
            complete: ({data}) => {
                const rows = (data as any[]).map((row) => ({
                    name: String(row['name'] ?? '').trim(), // 주주명
                    type: String(row['type'] ?? '').trim(), // 주식종류
                    shares: Number(String(row['shares'] ?? '0').replaceAll(',', '').trim()), // 주식수
                    id: String(row['id'] ?? '').trim(), // 주주번호
                }));

                const cleaned = rows.filter(
                    (r) => r.name && r.type && r.id && Number.isFinite(r.shares)
                );

                setShareholders(cleaned);
            },
            error: (err) => {
                console.error('CSV 파싱 오류:', err.message);
            },
        });
    };

    return (
        <div className="shareholder-container">
            <h2>주주명부 등록</h2>

            <div className="info-box">
                <p>주주명부를 업로드하면 자동으로 주주 정보를 파싱합니다.</p>
                <p>
                    파일에는 <strong>주주명, 주식종류, 주식수, 주주번호</strong> 헤더가 포함되어야 합니다.
                </p>
            </div>

            <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (submitting) return;

                    // ✅ 검증
                    if (!selectedMeetingId) {
                        alert('총회를 먼저 선택해주세요.');
                        return;
                    }
                    if (!file) {
                        alert('CSV 파일을 업로드해주세요.');
                        return;
                    }
                    if (shareholders.length === 0) {
                        alert('파싱된 주주 데이터가 없습니다.');
                        return;
                    }
                    if (!user?.id) {
                        alert('로그인이 필요합니다.');
                        return;
                    }

                    setSubmitting(true);
                    try {
                        // 1) 파일 업로드
                        const {fileName, filePath} = await uploadFile(file);

                        // 2) 주주명부 파일 정보 생성
                        const meta = await createJujuListFile({
                            meetingId: selectedMeetingId,
                            submitterId: user.id,
                            fileName,
                            filePath,
                        });

                        // 3) 주주 목록 저장
                        await saveShareholders(meta.id, selectedMeetingId, shareholders);

                        alert('주주명부가 저장되었습니다.');
                        // 필요 시 초기화
                        // setFile(null); setShareholders([]); setSearchTerm(''); setSelectedMeetingId(null);
                    } catch (err: any) {
                        console.error(err);
                        alert(`저장 중 오류가 발생했습니다.\n${err?.response?.data?.message ?? err.message}`);
                    } finally {
                        setSubmitting(false);
                    }
                }}
            >

                {/* 총회 검색/선택 */}
                <div className="form-row">
                    <label>총회 선택</label>
                    <div className="meeting-search-wrapper">
                        <input
                            type="text"
                            placeholder="총회 제목 검색"
                            value={searchTerm}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearchTerm(value);
                                if (value.trim() === '') {
                                    setFilteredMeetings([]);
                                    setSelectedMeetingId(null);
                                    return;
                                }

                                const results = Object.entries(meetingMap)
                                    .filter(([_, title]) => title?.includes(value))
                                    .map(([id, title]) => ({id: Number(id), title}));

                                setFilteredMeetings(results.slice(0, 8)); // 최대 8개 노출
                            }}
                            onFocus={() => {
                                if (searchTerm.trim()) {
                                    const results = Object.entries(meetingMap)
                                        .filter(([_, title]) => title?.includes(searchTerm))
                                        .map(([id, title]) => ({id: Number(id), title}));
                                    setFilteredMeetings(results.slice(0, 8));
                                }
                            }}
                        />

                        {filteredMeetings.length > 0 && (
                            <ul className="autocomplete-list">
                                {filteredMeetings.map((meeting) => (
                                    <li
                                        key={meeting.id}
                                        onMouseDown={() => {
                                            // blur 보다 먼저 실행되도록 onMouseDown 사용
                                            setSelectedMeetingId(meeting.id);
                                            setSearchTerm(meeting.title);
                                            setFilteredMeetings([]);
                                        }}
                                    >
                                        {meeting.title}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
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
                                handleFileChange({
                                    target: {files: e.dataTransfer.files},
                                } as unknown as React.ChangeEvent<HTMLInputElement>);
                            }
                        }}
                        onClick={() => document.getElementById('file-input')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드
                            <br/>
                            <small>.csv 파일만 업로드 가능</small>
                        </p>
                        <input
                            id="file-input"
                            type="file"
                            accept=".csv"
                            style={{display: 'none'}}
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
                            <th>주주명</th>
                            <th>주식종류</th>
                            <th>주식수</th>
                            <th>주주번호</th>
                        </tr>
                        </thead>
                        <tbody>
                        {shareholders.slice(0, 10).map((s, idx) => (
                            <tr key={idx}>
                                <td>{s.name}</td>
                                <td>{s.type}</td>
                                <td>{s.shares.toLocaleString()}</td>
                                <td>{s.id}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    <p>
                        <strong>{shareholders.length}</strong>명 등록됨
                        {' / '}
                        총 주식수: <strong>
                        {shareholders.reduce((sum, s) => sum + s.shares, 0).toLocaleString()}
                    </strong>주
                    </p>

                </div>

                <div className="form-row2">
                    <p> ⚠️ 총회 시작 전까지만 주주명부를 삭제하거나 다시 업로드할 수 있습니다.</p>
                </div>

                <div className="form-row">
                    <button type="submit" className="submit-button" disabled={submitting}>
                        {submitting ? '업로드 중...' : '등록 완료'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ShareholderRegister;
