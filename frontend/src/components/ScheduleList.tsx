// import React from 'react';
import ScheduleItem from './ScheduleItem';

const dummyData = [
    {
        "generalMeetingId": 1,
        "title": "2025년 1분기 주주총회",
        "companyName": "에이비씨 주식회사",
        "description": "분기 실적과 향후 계획 논의",
        "isOffline": true,
        "location": "서울 컨벤션 센터",
        "isPublic": true,
        "status": "예정",
        "totalIssuedShares": 100000000,
        "resultVideoUrl": null,
        "hostId": "host_001",
        "datetime": "2025-03-15T10:00:00"
    },
    {
        "generalMeetingId": 2,
        "title": "2025년 정기주주총회",
        "companyName": "엑스와이제이 유한회사",
        "description": "재무제표 승인 및 의결 진행",
        "isOffline": false,
        "location": null,
        "isPublic": false,
        "status": "예정",
        "totalIssuedShares": 50000000,
        "resultVideoUrl": null,
        "hostId": "host_002",
        "datetime": "2025-05-20T09:30:00"
    },
    {
        "generalMeetingId": 3,
        "title": "임시 주주총회",
        "companyName": "디이이에프 주식회사",
        "description": "합병 승인 관련 특별 안건 진행",
        "isOffline": true,
        "location": "부산 그랜드 호텔",
        "isPublic": false,
        "status": "완료",
        "totalIssuedShares": 75000000,
        "resultVideoUrl": "https://example.com/video/egm2025",
        "hostId": "host_003",
        "datetime": "2025-01-10T14:00:00"
    },
    {
        "generalMeetingId": 4,
        "title": "하반기 전략 회의",
        "companyName": "지에이치아이 기업",
        "description": "하반기 전략 변경 논의",
        "isOffline": false,
        "location": null,
        "isPublic": true,
        "status": "진행중",
        "totalIssuedShares": 120000000,
        "resultVideoUrl": null,
        "hostId": "host_004",
        "datetime": "2025-07-01T11:00:00"
    },
    {
        "generalMeetingId": 5,
        "title": "배당금 지급 투표",
        "companyName": "제이케이엘 홀딩스",
        "description": "배당금 지급 안건에 대한 투표",
        "isOffline": true,
        "location": "인천 비즈니스 센터",
        "isPublic": true,
        "status": "완료",
        "totalIssuedShares": 90000000,
        "resultVideoUrl": "https://example.com/video/dividend2025",
        "hostId": "host_005",
        "datetime": "2025-04-25T15:00:00"
    },
    {
        "generalMeetingId": 6,
        "title": "지속가능경영 보고회 2025",
        "companyName": "엠엔오 그룹",
        "description": "지속가능경영 활동 및 보고서 발표",
        "isOffline": true,
        "location": "대구 엑스포 홀",
        "isPublic": true,
        "status": "예정",
        "totalIssuedShares": 110000000,
        "resultVideoUrl": null,
        "hostId": "host_006",
        "datetime": "2025-06-10T13:30:00"
    },
    {
        "generalMeetingId": 7,
        "title": "이사회 선거",
        "companyName": "피큐알 주식회사",
        "description": "신임 이사 선출을 위한 선거 진행",
        "isOffline": false,
        "location": null,
        "isPublic": false,
        "status": "예정",
        "totalIssuedShares": 65000000,
        "resultVideoUrl": null,
        "hostId": "host_007",
        "datetime": "2025-03-30T10:00:00"
    },
    {
        "generalMeetingId": 8,
        "title": "재무 검토 회의",
        "companyName": "에스티유 주식회사",
        "description": "지난 분기 재무 데이터 검토",
        "isOffline": true,
        "location": "대전 컨벤션 센터",
        "isPublic": true,
        "status": "완료",
        "totalIssuedShares": 80000000,
        "resultVideoUrl": "https://example.com/video/finance2025",
        "hostId": "host_008",
        "datetime": "2025-02-15T09:00:00"
    },
    {
        "generalMeetingId": 9,
        "title": "특별 배당금 발표",
        "companyName": "브이더블유엑스 주식회사",
        "description": "특별 배당금 및 전망 발표",
        "isOffline": true,
        "location": "세종 국립 컨벤션 센터",
        "isPublic": true,
        "status": "완료",
        "totalIssuedShares": 70000000,
        "resultVideoUrl": "https://example.com/video/specialdividend",
        "hostId": "host_009",
        "datetime": "2025-01-25T16:00:00"
    },
    {
        "generalMeetingId": 10,
        "title": "미래 사업 계획 수립",
        "companyName": "와이지에이 기업",
        "description": "신시장 진출 및 사업 계획 논의",
        "isOffline": false,
        "location": null,
        "isPublic": true,
        "status": "예정",
        "totalIssuedShares": 95000000,
        "resultVideoUrl": null,
        "hostId": "host_010",
        "datetime": "2025-08-05T14:30:00"
    }
];

const ScheduleList: React.FC = () => {
    return (
        <div className="w-full flex flex-col gap-4">
            {dummyData.map((item) => (
                <ScheduleItem key={item.generalMeetingId} {...item} />
            ))}
        </div>
    );
};

export default ScheduleList;
