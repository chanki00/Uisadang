// src/pages/Document/RelatedPartyReport.tsx
import React, {useEffect, useMemo, useState} from 'react';
import Papa from 'papaparse';
import '../../styles/ShareholderRegister.css'; // 업로드 공용 스타일 재사용
import {useAuth} from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';
import {useAgendaList} from '../../hooks/useAgendaList';
import {useLocation, useNavigate} from 'react-router-dom';

/** /v1/file/upload 응답 (filePath/filepath 혼용 대비) */
type UploadResp = { fileName: string; filePath?: string; filepath?: string };

/** /v1/related-file 생성 요청 (백엔드 스펙: 카멜케이스) */
type RelatedFileCreateReq = {
    agendaId: number;
    meetingId: number;
    reason: string;
    fileName: string;
    filePath: string; // ← camelCase
    jujuNum: string;  // ← camelCase
};

/** 이해관계자 CSV 1행 타입(차감 수량) */
type RelatedCsvRow = {
    jujuNum: string;       // 주주번호
    shares: number;        // 차감할 주식수
    name?: string;         // 주주명(표시용)
    type?: string;         // 주식종류(표시용)
    reason?: string;       // 사유(옵션)
};

/** 간단한 총회 타입 */
type MeetingLite = { id: number; title: string; hostId?: number };

const RelatedPartyReport: React.FC = () => {
    const navigate = useNavigate();
    const {user} = useAuth();
    const location = useLocation();
    const {meetingId: prefMeetingId, meetingTitle: prefMeetingTitle} =
        (location.state || {}) as { meetingId?: number; meetingTitle?: string };

    // ─────────────────────────────────────────────
    // 상태
    // ─────────────────────────────────────────────
    const [myMeetings, setMyMeetings] = useState<MeetingLite[]>([]);
    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMeetings, setFilteredMeetings] = useState<MeetingLite[]>([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);

    // meeting 선택되면 해당 meeting의 agenda 목록 조회
    const {agendas = []} = useAgendaList(selectedMeetingId ?? 0);
    const [selectedAgendaId, setSelectedAgendaId] = useState<number | null>(null);

    // 증빙 파일(related-file 용)
    const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

    // 이해관계자 CSV
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [csvRows, setCsvRows] = useState<RelatedCsvRow[]>([]);
    const [submitting, setSubmitting] = useState(false);

    // ─────────────────────────────────────────────
    // 내 총회 불러오기 & 프리필
    // ─────────────────────────────────────────────
    useEffect(() => {
        const fetchMyMeetings = async () => {
            try {
                const res = await axiosInstance.get<MeetingLite[]>('/v1/meeting/all');
                const mine = (res.data || []).filter((m: any) => m.hostId === user?.id);
                setMyMeetings(mine);
            } catch {
                setMyMeetings([]);
            }
        };
        if (user?.id) fetchMyMeetings();
    }, [user?.id]);

    useEffect(() => {
        const map = (myMeetings || []).reduce<Record<number, string>>((acc, m) => {
            acc[m.id] = m.title;
            return acc;
        }, {});
        setMeetingMap(map);
    }, [myMeetings]);

    // 프리필: 이전 페이지에서 넘어온 값 적용
    useEffect(() => {
        if (typeof prefMeetingId === 'number') setSelectedMeetingId(prefMeetingId);
        if (prefMeetingTitle) setSearchTerm(prefMeetingTitle);
    }, [prefMeetingId, prefMeetingTitle]);

    // meeting이 바뀌면 agenda 초기화
    useEffect(() => {
        setSelectedAgendaId(null);
    }, [selectedMeetingId]);

    const selectedMeetingTitle = useMemo(
        () => (selectedMeetingId ? meetingMap[selectedMeetingId] : ''),
        [selectedMeetingId, meetingMap]
    );

    // 현재 선택한 안건의 totalStocks (주주명부 업로드로 들어간 현재 값)
    const currentAgendaTotal = useMemo(() => {
        const a = agendas.find((x: any) => x.id === selectedAgendaId);
        return a?.totalStocks ?? 0;
    }, [agendas, selectedAgendaId]);

    // ─────────────────────────────────────────────
    // API helpers
    // ─────────────────────────────────────────────
    // 업로드 응답의 filePath/filepath 혼용을 받아 항상 { fileName, filePath }로 반환
    const uploadFile = async (f: File): Promise<{ fileName: string; filePath: string }> => {
        const fd = new FormData();
        fd.append('file', f);
        const {data} = await axiosInstance.post<UploadResp>('/v1/file/upload', fd);
        const filePath = data.filePath ?? data.filepath; // 혼용 대응
        if (!filePath) throw new Error('Upload response missing filePath/filepath');
        return {fileName: data.fileName, filePath};
    };

    // 백엔드 스펙이 카멜케이스이므로 그대로 전송
    const createRelatedFile = async (req: RelatedFileCreateReq) => {
        const {data} = await axiosInstance.post('/v1/related-file', req, {
            headers: {'Content-Type': 'application/json; charset=UTF-8'},
        });
        return data;
    };

    // 안건 업데이트(필수 필드 유지 + totalStocks만 교체)
    const updateAgendaTotalStocks = async (agendaId: number, newTotal: number) => {
        const a = agendas.find((x: any) => x.id === agendaId);
        if (!a) throw new Error('선택한 안건 정보를 찾을 수 없습니다.');

        const body = {
            meetingId: Number(a.meetingId ?? selectedMeetingId),
            title: a.title ?? '',
            description: a.description ?? '',
            type: a.type ?? '보통결의',
            totalStocks: Number.isFinite(newTotal) ? Number(newTotal) : 0,
        };

        console.log('[PUT] /v1/agenda/%s body =', agendaId, body, typeof body.totalStocks);
        await axiosInstance.put(`/v1/agenda/${agendaId}`, body, {
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        });
    };


    // ─────────────────────────────────────────────
    // CSV 파싱 (헤더 유무 둘 다 허용)
    // ─────────────────────────────────────────────
    const parseRelatedCsv = (file: File) => {
        Papa.parse(file, {
            header: false,            // 헤더 없어도 동작하도록 false
            skipEmptyLines: true,
            complete: ({data}) => {
                // data: any[][] 형식 (각 행은 배열)
                const rows = (data as any[])
                    .map((row) => {
                        const arr = Array.isArray(row) ? row : Object.values(row);
                        // 헤더 추정: 첫 줄이 "주주명/주식종류/주식수/주주번호" 같은 텍스트면 건너뜀
                        if (
                            typeof arr[0] === 'string' &&
                            (arr[0].includes('주주명') || arr[0].toLowerCase().includes('name'))
                        ) {
                            return null; // 헤더 행
                        }
                        const name = String(arr[0] ?? '').trim();
                        const type = String(arr[1] ?? '').trim();
                        const shares = Number(String(arr[2] ?? '0').replaceAll(',', '').trim()) || 0; // 차감 수량
                        const jujuNum = String(arr[3] ?? '').trim();

                        if (!jujuNum) return null; // 주주번호 없으면 스킵

                        return {
                            name,
                            type,
                            shares,
                            jujuNum,
                        } as RelatedCsvRow;
                    })
                    .filter(Boolean) as RelatedCsvRow[];

                setCsvRows(rows);
            },
            error: () => alert('CSV 파싱 중 오류가 발생했습니다.'),
        });
    };

    const onPickCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (!f.name.toLowerCase().endsWith('.csv')) {
            alert('CSV 파일만 업로드 가능합니다.');
            return;
        }
        setCsvFile(f);
        parseRelatedCsv(f);
    };

    // ─────────────────────────────────────────────
    // 차감합계, 업데이트될 남은 의결권 수
    // ─────────────────────────────────────────────
    const minusTotal = useMemo(
        () => csvRows.reduce((sum, r) => sum + (Number(r.shares) || 0), 0),
        [csvRows]
    );

    const remainingTotal = useMemo(
        () => Math.max(0, Number(currentAgendaTotal) - Number(minusTotal)),
        [currentAgendaTotal, minusTotal]
    );

    // ─────────────────────────────────────────────
    // 제출: CSV 여러 행 → related-file 생성 + 안건 totalStocks 업데이트
    // ─────────────────────────────────────────────
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (submitting) return;

        if (!selectedMeetingId) return alert('총회를 먼저 선택해주세요.');
        if (!selectedAgendaId) return alert('안건을 선택해주세요.');
        if (!csvRows.length) return alert('이해관계자 CSV를 업로드해주세요.');
        if (!evidenceFile) return alert('증빙 파일을 업로드해주세요.');

        setSubmitting(true);
        try {
            // 1) 증빙 파일 1회 업로드
            const {fileName, filePath} = await uploadFile(evidenceFile);

            // 2) CSV 각 행을 /v1/related-file 로 생성 (주주번호, 사유, 파일정보 포함)
            for (const row of csvRows) {
                await createRelatedFile({
                    meetingId: selectedMeetingId,
                    agendaId: selectedAgendaId,
                    reason: row.reason || '이해관계자 신고',
                    fileName,
                    filePath,
                    jujuNum: row.jujuNum,      // ✅ 정확한 카멜케이스
                });
            }

            // 3) 현재 안건 totalStocks - 차감합계 → 업데이트
            await updateAgendaTotalStocks(selectedAgendaId, remainingTotal);

            // ✅ 1차 알림: 등록 완료
            alert(
                `제출 완료되었습니다`
            );

            // ✅ 2차 확인: 추가 신고 여부
            const more = window.confirm(
                '추가로 신고 할 이해관계자 서류가 남아있습니까?'
            );

            if (more) {
                // 현재 페이지 새로고침 (react-router v6)
                navigate(0);
                // 또는 필요시: window.location.reload();
            } else {
                // 상세 페이지로 이동
                navigate(`/schedule/detail/${selectedMeetingId}`, {
                    state: {
                        from: 'related-party-report',
                        agendaId: selectedAgendaId,
                        updatedTotalStocks: remainingTotal,
                    },
                });
            }


        } catch (err: any) {
            alert(`등록/업데이트 중 오류가 발생했습니다.\n${err?.response?.data?.message ?? err.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="shareholder-container">
            <h2>이해관계자 신고</h2>

            <div className="info-box">
                <p>
                    이해관계자 <b>csv</b>를 업로드하면 선택한 안건의 현재 총괄주식수 에서
                    csv의 <b>차감 합계</b>를 빼서 <b>업데이트</b>합니다.
                </p>
            </div>

            <form onSubmit={onSubmit}>
                {/* 총회 선택 */}
                <div className="form-row">
                    <label>총회 선택</label>
                    <div className="meeting-search-wrapper">
                        <input
                            type="text"
                            placeholder="총회 제목 검색"
                            value={searchTerm}
                            onChange={(e) => {
                                const v = e.target.value;
                                setSearchTerm(v);
                                if (!v.trim()) {
                                    setFilteredMeetings([]);
                                    setSelectedMeetingId(null);
                                    return;
                                }
                                const results = Object.entries(meetingMap)
                                    .filter(([_, title]) => title?.includes(v))
                                    .map(([id, title]) => ({id: Number(id), title}));
                                setFilteredMeetings(results.slice(0, 8));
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
                                {filteredMeetings.map((m) => (
                                    <li
                                        key={m.id}
                                        onMouseDown={() => {
                                            setSelectedMeetingId(m.id);
                                            setSearchTerm(m.title);
                                            setFilteredMeetings([]);
                                        }}
                                    >
                                        {m.title}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* 안건 선택 */}
                <div className="form-row">
                    <label>안건 선택</label>
                    <select
                        value={selectedAgendaId ?? ''}
                        onChange={(e) => setSelectedAgendaId(Number(e.target.value) || null)}
                        disabled={!selectedMeetingId}
                    >
                        <option value="">안건을 선택하세요</option>
                        {agendas.map((a: any) => (
                            <option key={a.id} value={a.id}>
                                {a.title}
                            </option>
                        ))}
                    </select>
                </div>

                {/* 이해관계자 CSV 업로드 */}
                <div className="form-row">
                    <label>이해관계자 CSV 업로드</label>
                    <div
                        className={`upload-drop-zone ${csvFile ? 'uploaded' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files?.[0]) {
                                const f = e.dataTransfer.files[0];
                                setCsvFile(f);
                                parseRelatedCsv(f);
                            }
                        }}
                        onClick={() => document.getElementById('related-csv')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드
                            <br/>
                            <small>.csv 파일만 업로드를 할 수 있습니다</small>
                        </p>
                        <input
                            id="related-csv"
                            type="file"
                            accept=".csv"
                            style={{display: 'none'}}
                            onChange={onPickCsv}
                        />
                    </div>
                    {csvFile && (
                        <div className="uploaded-file-row">
                            <p className="uploaded-filename">
                                CSV: {csvFile.name} ({csvRows.length}행)
                            </p>
                        </div>
                    )}
                </div>

                {/* 증빙 파일 업로드 (related-file에 첨부) */}
                <div className="form-row">
                    <label>증빙 파일 업로드</label>
                    <div
                        className={`upload-drop-zone ${evidenceFile ? 'uploaded' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files?.[0]) setEvidenceFile(e.dataTransfer.files[0]);
                        }}
                        onClick={() => document.getElementById('related-file-input')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드
                        </p>
                        <input
                            id="related-file-input"
                            type="file"
                            style={{display: 'none'}}
                            onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                        />
                    </div>
                    {evidenceFile && (
                        <div className="uploaded-file-row">
                            <p className="uploaded-filename">증빙 파일: {evidenceFile.name}</p>
                        </div>
                    )}
                </div>

                {/* 파싱 미리보기 & 결과 미리보기 */}
                {csvRows.length > 0 && (
                    <>
                        <div className="form-row">
                            <label>csv 미리보기 (최대 10행)</label>
                            <table className="shareholder-table">
                                <thead>
                                <tr>
                                    <th>주주명</th>
                                    <th>주식종류</th>
                                    <th>차감 주식수</th>
                                    <th>주주번호</th>
                                </tr>
                                </thead>
                                <tbody>
                                {csvRows.slice(0, 10).map((r, idx) => (
                                    <tr key={idx}>
                                        <td>{r.name}</td>
                                        <td>{r.type}</td>
                                        <td>{r.shares.toLocaleString()}</td>
                                        <td>{r.jujuNum}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            <p>
                                <strong>{csvRows.length}</strong>명 / 차감 합계:{' '}
                                <strong>{minusTotal.toLocaleString()}</strong>
                            </p>
                        </div>
                    </>
                )}

                <div className="form-row">
                    <button type="submit" className="submit-button" disabled={submitting}>
                        {submitting ? '처리 중...' : '신고 등록 & 총괄주식수 업데이트'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RelatedPartyReport;
