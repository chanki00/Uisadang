import React, {useEffect, useRef, useState} from 'react';
import '../styles/Main.css';
import Footer from "../components/Footer";
import {useUpcomingMeetings} from '../hooks/useUpcomingMeetings';
import dayjs from 'dayjs';
import {useNavigate} from "react-router-dom";
import {Meeting} from '../types/Meeting';


interface MainProps {
    isSidebarOpen: boolean;
}

const Main: React.FC<MainProps> = ({isSidebarOpen}) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [sectionIndex, setSectionIndex] = useState(0);
    const NUM_SECTIONS = 4;
    const {meetings, loading, error} = useUpcomingMeetings();

    const [page, setPage] = useState(0);
    const itemsPerPage = 3;

    const totalPages = Math.ceil(meetings.length / itemsPerPage);
    const pagedMeetings = meetings.slice(
        page * itemsPerPage,
        page * itemsPerPage + itemsPerPage
    );

    const navigate = useNavigate();

    const sections = [0, 1, 2, 3];


    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleWheel = (e: WheelEvent) => {
            if (isSidebarOpen) return;
            e.preventDefault();
            if (container.dataset.scrolling === 'true') return;
            container.dataset.scrolling = 'true';

            if (e.deltaY > 0 && sectionIndex < NUM_SECTIONS - 1) {
                setSectionIndex((prev) => prev + 1);
            } else if (e.deltaY < 0 && sectionIndex > 0) {
                setSectionIndex((prev) => prev - 1);
            }

            setTimeout(() => {
                container.dataset.scrolling = 'false';
            }, 1000);
        };

        window.addEventListener('wheel', handleWheel, {passive: false});
        return () => window.removeEventListener('wheel', handleWheel);
    }, [sectionIndex, isSidebarOpen]);

    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            container.scrollTo({
                top: window.innerHeight * sectionIndex,
                behavior: 'smooth',
            });
        }
    }, [sectionIndex]);

    return (
        <>
            <div ref={containerRef} className="scroll-container">
                {/* Section 1 */}
                <div className="section section--light">
                    <h1 className="section-title-1">전자주주총회의 새로운 시작</h1>
                    <p className="section-desc">
                        언제 어디서나 안전하고 편리하게 주주총회에 참석하세요
                    </p>
                    <button className="hero-button" onClick={() => navigate('/schedule')}>시작하기</button>
                </div>

                {/* Section 2 */}
                <div className="section section--blue">
                    <h1 className="section-title-1">예정된 주주총회</h1>
                    <p className="section-desc">다가오는 주주총회 일정을 확인해보세요</p>

                    {loading ? (
                        <p>불러오는 중...</p>
                    ) : error ? (
                        <p>{error}</p>
                    ) : (
                        <>
                            <div className="card-wrapper">
                                {pagedMeetings.map((meeting) => (
                                    <div key={meeting.meetingId} className="card1">
                                        {/* ⬇️ 상단 콘텐츠 래퍼 */}
                                        <div className="card-content">
                                            <div className="card-header">
                                                <div>{dayjs(meeting.datetime).format('YYYY.MM.DD HH:mm')}</div>
                                                <div className="card-status">{meeting.status}</div>
                                            </div>
                                            <div className="card-title">{meeting.title}</div>
                                            <div className="card-text">{meeting.description}</div>
                                        </div>

                                        <button className="card-button"
                                                onClick={() => navigate(`/Schedule/${meeting.meetingId}`)}>
                                            상세보기
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* 페이지 네비게이션 */}
                            <div className="card-pagination">
                                <button
                                    className="prev-button"
                                    onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                                    disabled={page === 0}
                                >
                                    ◀ 이전
                                </button>
                                <button
                                    className="next-button"
                                    onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
                                    disabled={page >= totalPages - 1}
                                >
                                    다음 ▶
                                </button>
                            </div>
                        </>
                    )}
                </div>


                {/* Section 3 */}
                <div className="section section--light">
                    <h2 className="section-title-1">주요 서비스</h2>
                    <p className="section-desc">의사당이 제공하는 핵심 기능들을 확인해보세요</p>
                    <div className="card-wrapper">
                        <div className="card2">
                            <div className="card-top">
                                <div className="card-icon">📋</div>
                                <div className="card-title">실시간 주주총회</div>
                            </div>
                            <div className="card-text">
                                온라인으로 안전하고 편리하게 안건에 투표할 수 있습니다.
                            </div>
                        </div>
                        <div className="card2">
                            <div className="card-top">
                                <div className="card-icon">👥</div>
                                <div className="card-title">주주 관리</div>
                            </div>
                            <div className="card-text">
                                주주명부 확인부터 본인 인증까지 종합적인 주주 서비스를 제공합니다.
                            </div>
                        </div>
                        <div className="card2">
                            <div className="card-top">
                                <div className="card-icon">📅</div>
                                <div className="card-title">총회 관리</div>
                            </div>
                            <div className="card-text">
                                주주총회 생성부터 관리까지 통합된 솔루션을 제공합니다.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 4 */}
                <div className="section section--bottom">
                    <div className="cta-wrapper">
                        <h2 className="section-title-2">지금 시작하세요</h2>
                        <p className="section-desc2">의사당과 함께 더 스마트한 주주총회를 시작해보세요</p>
                        <div className="btn">
                            <button className="bottom-button1" onClick={() => navigate('/createmeeting')}>총회 생성하기</button>
                            <button className="bottom-button2">서비스 문의</button>
                        </div>
                    </div>
                    <div className="footer-wrapper">
                        <Footer/>
                    </div>
                </div>
            </div>

            {/* Scroll Indicator */}
            {!isSidebarOpen && (
                <div className="scroll-indicator">
                    {sections.map((index) => (
                        <div
                            key={`dot-${index}`}  // 🔐 문자열로 명확히
                            className={`dot ${sectionIndex === index ? 'active' : ''}`}
                            onClick={() => setSectionIndex(index)}
                        />
                    ))}
                </div>
            )}
        </>
    );
};

export default Main;
