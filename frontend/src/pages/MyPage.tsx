import React, { useEffect, useState } from 'react';

interface UserInfo {
    id: number;
    email: string;
    name: string;
    nickname: string;
    userType: '개인' | '법인';
}

interface CertifiedMeeting {
    generalMeetingId: number;
    title: string;
    companyName: string;
    datetime: string;
    isCertified: boolean;
}

interface VoteRecord {
    agendaTitle: string;
    voteResult: '찬성' | '반대' | '기권';
    votedAt: string;
}

const MyPage: React.FC = () => {
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [certifiedMeetings, setCertifiedMeetings] = useState<CertifiedMeeting[]>([]);
    const [voteRecords, setVoteRecords] = useState<VoteRecord[]>([]);

    useEffect(() => {
        // 🔧 여기에 API 연동 또는 더미 데이터 사용
        setUserInfo({
            id: 1,
            email: 'user@example.com',
            name: '홍길동',
            nickname: '길동이',
            userType: '개인',
        });

        setCertifiedMeetings([
            {
                generalMeetingId: 1,
                title: '2025년 정기주주총회',
                companyName: '에이비씨 주식회사',
                datetime: '2025-03-15T10:00:00',
                isCertified: true,
            },
            {
                generalMeetingId: 2,
                title: '2025년 임시주주총회',
                companyName: '엑스와이제이 유한회사',
                datetime: '2025-06-01T14:00:00',
                isCertified: false,
            },
        ]);

        setVoteRecords([
            {
                agendaTitle: '배당금 지급 안건',
                voteResult: '찬성',
                votedAt: '2025-03-15T10:35:00',
            },
            {
                agendaTitle: '이사회 선출',
                voteResult: '반대',
                votedAt: '2025-06-01T14:45:00',
            },
        ]);
    }, []);

    return (
        <div className="mypage-container p-6">
            <h2 className="text-2xl font-bold mb-4">마이페이지</h2>

            {userInfo && (
                <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-2">기본 정보</h3>
                    <p>이름: {userInfo.name}</p>
                    <p>이메일: {userInfo.email}</p>
                    <p>닉네임: {userInfo.nickname}</p>
                    <p>회원구분: {userInfo.userType}</p>
                </div>
            )}

            <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">주주 인증 현황</h3>
                <ul className="list-disc pl-5">
                    {certifiedMeetings.map((meeting) => (
                        <li key={meeting.generalMeetingId}>
                            <strong>{meeting.title}</strong> - {meeting.companyName} /{' '}
                            {new Date(meeting.datetime).toLocaleString()} /{' '}
                            {meeting.isCertified ? '✅ 인증됨' : '❌ 미인증'}
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <h3 className="text-xl font-semibold mb-2">투표 기록</h3>
                <ul className="list-disc pl-5">
                    {voteRecords.map((vote, idx) => (
                        <li key={idx}>
                            <strong>{vote.agendaTitle}</strong> - {vote.voteResult} ({new Date(vote.votedAt).toLocaleString()})
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default MyPage;
