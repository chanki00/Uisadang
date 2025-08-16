// src/pages/Document/RelatedPartyReport.tsx
import React, { useEffect, useMemo, useState } from 'react';
import '../../styles/ShareholderRegister.css'; // 기존 업로드 페이지 스타일 재사용
import { useAuth } from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';
import { useAgendaList } from '../../hooks/useAgendaList';

/** /v1/file/upload 응답 (filePath/filepath 혼용 대비) */
type UploadResp = { fileName: string; filePath?: string; filepath?: string };

/** /v1/related-file 생성 요청 */
type RelatedFileCreateReq = {
    agendaId: number;
    meetingId: number;
    reason: string;
    fileName: string;
    filepath: string; // ⚠️ 소문자 key
};

/** /v1/related-file 생성 응답 */
type RelatedFile = {
    id: number;
    agendaId: number;
    meetingId: number;
    submitterId: number;
    jujuNum?: string;
    reason: string;
    fileName: string;
    filepath: string;
};

/** 자동완성용 총회 타입 */
type MeetingLite = { id: number; title: string; hostId?: number };

const RelatedPartyReport: React.FC = () => {
    const { user } = useAuth();

    // ─────────────────────────────────────────────
    // 상태
    // ─────────────────────────────────────────────
    const [myMeetings, setMyMeetings] = useState<MeetingLite[]>([]);
    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMeetings, setFilteredMeetings] = useState<MeetingLite[]>([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);

    // meeting이 선택되면 agenda 목록
    const { agendas = [] } = useAgendaList(selectedMeetingId ?? 0);
    const [selectedAgendaId, setSelectedAgendaId] = useState<number | null>(null);

    // 본문 필드
    const [jujuNum, setJujuNum] = useState(''); // POST /v1/related/juju/{relatedId} 에서 사용 (⚠️ body key: jujuNUM)
    const [reason, setReason] = useState('');

    // 파일
    const [file, setFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // ─────────────────────────────────────────────
    // 내 총회 불러오기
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

    // meeting이 바뀌면 agenda 초기화
    useEffect(() => {
        setSelectedAgendaId(null);
    }, [selectedMeetingId]);

    const selectedMeetingTitle = useMemo(
        () => (selectedMeetingId ? meetingMap[selectedMeetingId] : ''),
        [selectedMeetingId, meetingMap]
    );

    // ─────────────────────────────────────────────
    // API helpers
    // ─────────────────────────────────────────────
    const uploadFile = async (f: File): Promise<{ fileName: string; filepath: string }> => {
        const fd = new FormData();
        fd.append('file', f);
        const { data } = await axiosInstance.post<UploadResp>('/v1/file/upload', fd);
        const filepath = data.filepath ?? data.filePath; // 서버 혼용 대응
        if (!filepath) throw new Error('Upload response missing filepath');
        return { fileName: data.fileName, filepath };
    };

    const createRelatedFile = async (req: RelatedFileCreateReq): Promise<RelatedFile> => {
        const { data } = await axiosInstance.post<RelatedFile>('/v1/related-file', req, {
            headers: { 'Content-Type': 'application/json' },
        });
        return data;
    };

    const attachJujuToRelated = async (relatedId: number, jujuNUM: string) => {
        await axiosInstance.post(
            `/v1/related/juju/${relatedId}`,
            { jujuNUM }, // ⚠️ 대문자 NUM
            { headers: { 'Content-Type': 'application/json' } }
        );
    };

    // ─────────────────────────────────────────────
    // 핸들러
    // ─────────────────────────────────────────────
    const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setFile(f);
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (submitting) return;

        if (!selectedMeetingId) return alert('총회를 먼저 선택해주세요.');
        if (!selectedAgendaId) return alert('안건을 선택해주세요.');
        if (!jujuNum.trim()) return alert('주주번호(jujuNUM)를 입력해주세요.');
        if (!reason.trim()) return alert('신고 사유를 입력해주세요.');
        if (!file) return alert('증빙 파일을 업로드해주세요.');

        setSubmitting(true);
        try {
            // 1) 파일 업로드
            const { fileName, filepath } = await uploadFile(file);

            // 2) 이해관계 신고 생성
            const related = await createRelatedFile({
                meetingId: selectedMeetingId,
                agendaId: selectedAgendaId,
                reason: reason.trim(),
                fileName,
                filepath, // ⚠️ 소문자 key
            });

            // 3) 주주번호 연결
            await attachJujuToRelated(related.id, jujuNum.trim());

            alert('이해관계자 신고가 등록되었습니다.');
            // 초기화
            setReason('');
            setJujuNum('');
            setFile(null);
        } catch (err: any) {
            alert(`등록 중 오류가 발생했습니다.\n${err?.response?.data?.message ?? err.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="shareholder-container">
            <h2>이해관계자 신고</h2>

            <div className="info-box">
                <p>증빙 파일 업로드 후 안건/총회/주주번호/사유를 입력하여 이해관계자 신고를 등록합니다.</p>
            </div>

            <form onSubmit={onSubmit}>
                {/* 총회 자동완성 선택 */}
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
                                    .map(([id, title]) => ({ id: Number(id), title }));
                                setFilteredMeetings(results.slice(0, 8));
                            }}
                            onFocus={() => {
                                if (searchTerm.trim()) {
                                    const results = Object.entries(meetingMap)
                                        .filter(([_, title]) => title?.includes(searchTerm))
                                        .map(([id, title]) => ({ id: Number(id), title }));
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
                    {selectedMeetingId && (
                        <p className="hint">
                            선택됨: <b>{selectedMeetingTitle}</b> (ID: {selectedMeetingId})
                        </p>
                    )}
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

                {/* 주주번호 / 사유 */}
                <div className="form-row">
                    <label>주주번호</label>
                    <input
                        type="text"
                        placeholder="예) SH123456"
                        value={jujuNum}
                        onChange={(e) => setJujuNum(e.target.value)}
                    />
                </div>

                <div className="form-row">
                    <label>신고 사유</label>
                    <textarea
                        placeholder="이해관계자 신고 사유를 입력하세요"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={4}
                    />
                </div>

                {/* 파일 업로드 */}
                <div className="form-row">
                    <label>증빙 파일 업로드</label>
                    <div
                        className={`upload-drop-zone ${file ? 'uploaded' : ''}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                setFile(e.dataTransfer.files[0]);
                            }
                        }}
                        onClick={() => document.getElementById('related-file-input')?.click()}
                    >
                        <p className="upload-text">
                            파일을 드래그하거나 클릭하여 업로드
                            <br />
                            <small>허용 형식은 백엔드 설정을 따릅니다</small>
                        </p>
                        <input id="related-file-input" type="file" style={{ display: 'none' }} onChange={onPickFile} />
                    </div>

                    {file && (
                        <div className="uploaded-file-row">
                            <p className="uploaded-filename">업로드된 파일: {file.name}</p>
                            <button type="button" className="remove-file-button" onClick={() => setFile(null)}>
                                파일 삭제
                            </button>
                        </div>
                    )}
                </div>

                <div className="form-row">
                    <button type="submit" className="submit-button" disabled={submitting}>
                        {submitting ? '등록 중...' : '신고 등록'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RelatedPartyReport;
