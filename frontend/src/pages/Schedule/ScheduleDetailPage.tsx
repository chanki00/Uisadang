import {useParams} from 'react-router-dom';
import {useMeetingDetail} from '../../hooks/useMeetingDetail';
import {useAgendaList} from '../../hooks/useAgendaList';
import VoteModal from '../../components/Openvidu/molecules/VoteModal';
import JoinButton from './JoinButton';
import '../../styles/ScheduleDetailPage.css';

import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import React, {useMemo, useState} from 'react';

dayjs.locale('ko');

export default function ScheduleDetailPage() {
    const {meetingId} = useParams<{ meetingId: string }>();
    const meetingIdNum = Number(meetingId);

    const {data: meeting, loading: meetingLoading} = useMeetingDetail(meetingIdNum);
    const {agendas = [], loading: agendaLoading} = useAgendaList(meetingIdNum);

    const [isVoteOpen, setIsVoteOpen] = useState(false);

    const meetingTime = useMemo(
        () => (meeting?.datetime ? dayjs(meeting.datetime) : null),
        [meeting?.datetime]
    );

    // const daysToMeeting = useMemo(
    //   () => (meetingTime ? meetingTime.startOf('day').diff(dayjs().startOf('day'), 'day') : null),
    //   [meetingTime]
    // );
    const sortedagendas = agendas.sort((a, b) => a.title.localeCompare(b.title, "ko"))
    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;

    const formattedDate = meeting?.datetime
        ? dayjs(meeting.datetime).format('YYYY년 M월 D일 dddd A h시')
        : '-';

    // 상태 판별 (여유 있게 한국어 문자열 매칭)
    const statusText = (meeting?.status ?? '').trim();
    const isUpcoming = /예정/.test(statusText);         // 예정
    const isOngoing = /진행중/.test(statusText);         // 진행중
    const isEnded = /완료/.test(statusText);    // 완료

    // const canVote = isUpcoming;         // 진행중에는 사전투표 불가, 완료도 불가
    const canVote = false;         // 진행중에는 사전투표 불가, 완료도 불가
    const canEnter = !isEnded;          // 완료 상태에서는 입장 불가

    return (
        <>
            {/* 상단: 상세 정보 + 버튼 영역 */}
            <div className="meeting-container">
                <div className="meeting-header">
                    <h2>{meeting?.title ?? '-'}</h2>
                </div>

                {/* 기본 정보 표 */}
                <div className="basic-info">
                    <table className="info-table">
                        <colgroup>
                            <col style={{width: '20%'}}/>
                            <col style={{width: '80%'}}/>
                        </colgroup>
                        <tbody>
                        <tr>
                            <th scope="row">회사명</th>
                            <td className="value">{meeting?.companyName ?? '-'}</td>
                        </tr>
                        <tr>
                            <th scope="row">개최일</th>
                            <td className="value">{formattedDate}</td>
                        </tr>
                        <tr>
                            <th scope="row">개최 장소</th>
                            <td className="value">{meeting?.location ?? '-'}</td>
                        </tr>
                        <tr>
                            <th scope="row">내용</th>
                            <td className="value preline">{meeting?.description ?? '-'}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>

                {/* 상세 정보 표 */}
                <div className="basic-info">
                    <table className="info-table">
                        <colgroup>
                            <col style={{width: '20%'}}/>
                            <col style={{width: '80%'}}/>
                        </colgroup>
                        <tbody>
                        <tr>
                            <th scope="row">진행 방식</th>
                            <td className="value">{meeting?.isOffline ? '오프라인' : '온라인'}</td>
                        </tr>
                        <tr>
                            <th scope="row">공개 여부</th>
                            <td className="value">{meeting?.isPublic ? '공개' : '비공개'}</td>
                        </tr>
                        <tr>
                            <th scope="row">총 발행 주식 수</th>
                            <td className="value">
                                {typeof meeting?.totalStocks === 'number'
                                    ? `${meeting.totalStocks.toLocaleString()}주`
                                    : '-'}
                            </td>
                        </tr>
                        <tr>
                            <th scope="row">상태</th>
                            <td className="value">{meeting?.status ?? '-'}</td>
                        </tr>
                        <tr>
                            <th scope="row">영상</th>
                            <td className="value">
                                {meeting?.videoUrl ? (
                                    <a href={meeting.videoUrl} target="_blank" rel="noreferrer">
                                        {meeting.videoUrl}
                                    </a>
                                ) : (
                                    '아직 없음'
                                )}
                            </td>
                        </tr>
                        </tbody>
                    </table>
                </div>

                {/* 버튼 줄: 좌측 작은 사전투표 + 우측 전체폭 입장 버튼 */}
                <div className="meeting-actions">
                    {/* 사전투표: 예정에만 활성화. 진행중·완료는 disabled */}
                    <button
                        className="btn-vote"
                        disabled={!canVote}
                        aria-disabled={!canVote}
                        title={
                            canVote
                                ? '사전투표를 진행합니다.'
                                : isOngoing
                                    ? '진행중인 총회에서는 사전투표를 할 수 없습니다.'
                                    : '사전투표가 불가능한 상태입니다.'
                        }
                        onClick={() => {
                            if (canVote) setIsVoteOpen(true);
                        }}
                    >
                        사전투표
                    </button>

                    {/* 완료 상태일 때 입장 버튼 비활성화 스타일 & 클릭 차단 */}
                    <div
                        className={isEnded ? 'disabled-wrap' : undefined}
                        title={isEnded ? '완료된 총회는 입장할 수 없습니다.' : '회의장에 입장합니다.'}
                    >
                        <JoinButton meetingIdNum={meetingIdNum}/>
                    </div>

                </div>
            </div>

            {/* 하단: 안건 아코디언 */}
            <div className="meeting-container">
                <h3 className="Schedule-header">안건 목록</h3>

                <div className="agenda-accordion">
                    {agendas.length === 0 ? (
                        <div className="agenda-empty">등록된 안건이 없습니다.</div>
                    ) : (
                        sortedagendas.map((agenda, index) => (
                            <details
                                key={agenda.id ?? `${agenda.title}-${index}`}
                                className="agenda-acc"
                            >
                                <summary className="agenda-acc-toggle">
                                    <span className="agenda-acc-number">{index + 1}</span>
                                    <span className="agenda-acc-title">{agenda.title}</span>
                                    <span className="agenda-acc-chevron" aria-hidden="true"/>
                                </summary>

                                <div className="agenda-acc-panel">
                                    <table className="agenda-table">
                                        <tbody>
                                        <tr>
                                            <th scope="row">안건 내용</th>
                                            <td className="value preline">{agenda.description}</td>
                                        </tr>
                                        <tr>
                                            <th scope="row">유형</th>
                                            <td className="value">{agenda.type}</td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        ))
                    )}
                </div>
            </div>

            {isVoteOpen && canVote && (
                <VoteModal
                    isOpen={true}
                    onClose={() => setIsVoteOpen(false)}
                    meetingId={meetingIdNum}
                    agendas={agendas}
                    meetingTitle={meeting?.title}
                    meetingDate={meeting?.datetime}
                />
            )}
        </>
    );
}
