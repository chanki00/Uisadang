import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Sidebar.css';

type Item = { label: string; to?: string; external?: boolean };
type Group = { key: string; title: string; items: Item[] };

const GROUPS: Group[] = [
    {
        key: 'meeting',
        title: '주주총회 현황',
        items: [
            { label: '진행중인 주주총회', to: '/schedule/ongoing' },
            { label: '예정된 주주총회', to: '/schedule/upcoming' },
            { label: '끝난 주주총회', to: '/schedule/ended' },
        ],
    },
    {
        key: 'documents',
        title: '전자문서',
        items: [
            { label: '문서 선택', to: '/documents' },
            { label: '주주제안서', to: '/documents/upload/proposal/0' },
            { label: '위임장', to: '/documents/upload/proxy/0' },
            { label: '불통일투표', to: '/documents/upload/split-vote/0' },
            { label: '사전질의서', to: '/documents/upload/question/0' },
            { label: '공증위임장', to: '/documents/upload/notarization/0' },
        ],
    },
    {
        key: 'openvidu',
        title: '회의실',
        items: [
            { label: '회의 입장', to: '/meeting' },
            { label: '운영자 대시보드', to: '/admin/dashboard' },
            { label: '투표 결과', to: '/meetingresult' },
        ],
    },
    {
        key: 'account',
        title: '나의 정보',
        items: [
            { label: '로그인', to: '/login' },
            { label: '본인 인증', to: '/verify' },
            { label: '주주 마이페이지', to: '/mypage/juju' },
            { label: '관리자 마이페이지', to: '/mypage/admin' },
        ],
    },
    {
        key: 'etc',
        title: '기타',
        items: [
            { label: '고객센터', to: '/support' },
            { label: '자주 묻는 질문', to: '/faq' },
        ],
    },
];

const Sidebar: React.FC = () => {
    const [open, setOpen] = useState<Record<string, boolean>>(
        () => Object.fromEntries(GROUPS.map(g => [g.key, g.key === 'meeting']))
    );
    const location = useLocation();

    const toggle = (key: string) => setOpen(prev => ({ ...prev, [key]: !prev[key] }));

    return (
        <aside className="sidebar">
            <div className="sidebar-title">서류제출</div>
            {GROUPS.map(group => (
                <div key={group.key} className="group">
                    <button className="group-header" onClick={() => toggle(group.key)} aria-expanded={open[group.key]}>
                        <span>{group.title}</span>
                        <span className={`chevron ${open[group.key] ? 'open' : ''}`}>▾</span>
                    </button>
                    {open[group.key] && (
                        <ul className="group-list">
                            {group.items.map(item => (
                                <li key={item.label}>
                                    {item.to ? (
                                        <Link
                                            to={item.to}
                                            className={
                                                location.pathname.startsWith(item.to) ? 'active link' : 'link'
                                            }
                                        >
                                            {item.label}
                                        </Link>
                                    ) : (
                                        <span className="link disabled">{item.label}</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </aside>
    );
};

export default Sidebar;
