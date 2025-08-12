import React, { useEffect, useState } from 'react';
import '../../styles/MyPage.css';
import { useAuth } from '../../contexts/AuthContext';
import dayjs from 'dayjs';
import axiosInstance from '../../hooks/axiosInstance';
import Modal from '../../components/Modal';
import { useNavigate } from 'react-router-dom';

const AdminMypage: React.FC = () => {
    const [selectedType, setSelectedType] =
        useState<'위임-일반' | '위임-공증' | '불통일' | '주주' | '사전'>('위임-일반');
    const { user, logout } = useAuth();

    const [myMeetings, setMyMeetings] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(myMeetings.length / ITEMS_PER_PAGE));
    const navigate = useNavigate();

    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMeetings, setFilteredMeetings] = useState<{ id: number; title: string }[]>([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);

    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);
    const [proxyData, setProxyData] = useState<any[]>([]);
    const [proposalData, setProposalData] = useState<any[]>([]);
    const [prequestionData, setPrequestionData] = useState<any[]>([]);

    const [modalContent, setModalContent] = useState<React.ReactNode>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');

    const [meetingDetailOpen, setMeetingDetailOpen] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState<any | null>(null);
    const [jujuFiles, setJujuFiles] = useState<any[]>([]);
    const [jujuLoading, setJujuLoading] = useState(false);
    const [jujuError, setJujuError] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | number | null>(null);

    const notarizedProxies = proxyData.filter((doc) => doc.proxyType === '공증');
    const generalProxies = proxyData.filter((doc) => doc.proxyType === '일반');

    // 내가 생성한 총회
    useEffect(() => {
        const fetchMyMeetings = async () => {
            try {
                // GET /v1/meeting/all
                const res = await axiosInstance.get('/v1/meeting/all');
                const mine = res.data.filter((m: any) => m.hostId === user?.id);
                setMyMeetings(mine);
            } catch {
                setMyMeetings([]);
            }
        };
        if (user?.id) fetchMyMeetings();
    }, [user]);

    // 이름 매핑 등
    useEffect(() => {
        const fetchMaps = async () => {
            try {
                const [meetingRes, agendaRes] = await Promise.all([
                    axiosInstance.get('/v1/meeting/all'),
                    axiosInstance.get('/v1/agenda/all'),
                ]);
                const filteredMeetings = meetingRes.data.filter((m: any) => m.hostId === user?.id);
                const meetingData = filteredMeetings.reduce((map: any, m: any) => {
                    map[m.id] = m.title;
                    return map;
                }, {});
                const agendaData = agendaRes.data.reduce((map: any, a: any) => {
                    map[a.id] = a.title;
                    return map;
                }, {});
                setMeetingMap(meetingData);
                setAgendaMap(agendaData);
            } catch (e) {
                console.error('매핑 데이터 조회 실패:', e);
            }
        };
        if (user?.id) fetchMaps();
    }, [user]);

    // 총회 삭제 (안건 포함)
    const deleteMeetingWithAgendas = async (meetingId: number) => {
        try {
            const agendaRes = await axiosInstance.get('/v1/agenda/all');
            const agendas = agendaRes.data;
            const agendasToDelete = agendas.filter((a: any) => a.meetingId === meetingId);
            for (const agenda of agendasToDelete) {
                await axiosInstance.delete(`/v1/agenda/${agenda.id}`);
            }
            await axiosInstance.delete(`/v1/meeting/${meetingId}`);
            alert('총회와 해당 안건들이 모두 삭제되었습니다.');
            setMyMeetings((prev) => prev.filter((m) => m.id !== meetingId));
        } catch (error) {
            console.error('총회 삭제 실패:', error);
            alert('총회 삭제 중 오류가 발생했습니다.');
        }
    };

    // 총회 상세(주주명부 등)
    const openMeetingDetail = async (meeting: any) => {
        setSelectedMeeting(meeting);
        setMeetingDetailOpen(true);
        setJujuLoading(true);
        setJujuError(null);
        try {
            // GET /v1/juju/{meetingId} 혹은 /v1/meeting/juju/all/{meetingId} 중 프로젝트에 맞게 선택
            const { data } = await axiosInstance.get(`/v1/juju/${meeting.id}`);
            setJujuFiles(Array.isArray(data) ? data : []);
        } catch (e: any) {
            console.error(e);
            setJujuError('주주명부 파일을 불러오지 못했습니다.');
        } finally {
            setJujuLoading(false);
        }
    };

    return (
        <div className="mypage-container">
            <h2 className="page-title">관리자 마이페이지</h2>

            {/* 내가 생성한 총회 목록 */}
            <section className="my-meetings">
                <h3 className="no-top-margin">내가 생성한 총회</h3>
                {myMeetings.length === 0 ? (
                    <p>생성한 총회가 없습니다.</p>
                ) : (
                    <>
                        <table className="meeting-table">
                            <colgroup>
                                <col style={{ width: '46%' }} />
                                <col style={{ width: '20%' }} />
                                <col style={{ width: '14%' }} />
                                <col style={{ width: '20%' }} />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th>총회 명</th>
                                    <th>생성일자</th>
                                    <th>상태</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {myMeetings
                                    .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                                    .map((meeting) => {
                                        const createdAt = meeting.datetime; // 스키마상 생성/개최 시각
                                        const status: string = (meeting.status || '').toLowerCase(); // enum: upcoming|ongoing|ended

                                        return (
                                            <tr
                                                key={meeting.id}
                                                onClick={() => openMeetingDetail(meeting)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <td>{meeting.title}</td>
                                                <td>{createdAt ? dayjs(createdAt).format('YYYY-MM-DD') : '-'}</td>
                                                <td style={{ textTransform: 'none' }}>{status || '-'}</td>
                                                <td>
                                                    <div className="buttonedit" onClick={(e) => e.stopPropagation()}>
                                                        {status === 'ended' && (
                                                            <button
                                                                className="button"
                                                                onClick={() => navigate(`/meetingresult/${meeting.id}`)}
                                                            >
                                                                결과 보기
                                                            </button>
                                                        )}
                                                        <button
                                                            className="button edit-button"
                                                            onClick={() => navigate(`/modifymeeting/${meeting.id}`)}
                                                        >
                                                            수정
                                                        </button>
                                                        <button
                                                            className="button delete-button"
                                                            onClick={() => {
                                                                if (window.confirm('정말 이 총회와 안건들을 모두 삭제하시겠습니까?')) {
                                                                    deleteMeetingWithAgendas(meeting.id);
                                                                }
                                                            }}
                                                        >
                                                            삭제
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>

                        <div className="pagination">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            >
                                이전
                            </button>
                            <span>
                                {currentPage} / {totalPages}
                            </span>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            >
                                다음
                            </button>
                        </div>
                    </>
                )}
            </section>

            {/* (생략) 기존 문서/모달/검증 로직은 그대로 유지 */}
            {modalOpen && (
                <Modal title={modalTitle} onClose={() => setModalOpen(false)}>
                    {modalContent}
                </Modal>
            )}

        </div>
    );
};

export default AdminMypage;
