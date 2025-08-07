import React, {useEffect, useRef, useState} from 'react';
import '../styles/Main.css';
import Footer from "../components/Footer";
import {useUpcomingMeetings} from '../hooks/useUpcomingMeetings';
import dayjs from 'dayjs';
import {useNavigate} from "react-router-dom";
import {Meeting} from '../types/Meeting';
import {motion} from 'framer-motion';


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
    const lastCardDelay = 0.6 + (pagedMeetings.length - 1) * 0.1;

    const cardData = [
        { icon: "📋", title: "실시간 주주총회", text: "온라인으로 안전하고 편리하게 안건에 투표할 수 있습니다." },
        { icon: "👥", title: "주주 관리", text: "주주명부 확인부터 본인 인증까지 종합적인 주주 서비스를 제공합니다." },
        { icon: "📅", title: "총회 관리", text: "주주총회 생성부터 관리까지 통합된 솔루션을 제공합니다." },
    ];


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

        const handleKeyDown = (e: KeyboardEvent) => {
            if (isSidebarOpen) return;
            if (container.dataset.scrolling === 'true') return;

            if (e.key === 'ArrowDown' && sectionIndex < NUM_SECTIONS - 1) {
                container.dataset.scrolling = 'true';
                setSectionIndex((prev) => prev + 1);
                setTimeout(() => {
                    container.dataset.scrolling = 'false';
                }, 1000);
            } else if (e.key === 'ArrowUp' && sectionIndex > 0) {
                container.dataset.scrolling = 'true';
                setSectionIndex((prev) => prev - 1);
                setTimeout(() => {
                    container.dataset.scrolling = 'false';
                }, 1000);
            }
        };

        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('keydown', handleKeyDown);
        };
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
                    <motion.h1
                        className="section-title-1"
                        initial={{opacity: 0, y: 40}}
                        whileInView={{opacity: 1, y: 0}}
                        transition={{duration: 0.6}}
                        viewport={{once: true}}
                    >
                        전자주주총회 시대의 시작
                    </motion.h1>

                    <motion.p
                        className="section-desc"
                        initial={{opacity: 0, y: 40}}
                        whileInView={{opacity: 1, y: 0}}
                        transition={{duration: 0.6, delay: 0.2}}
                        viewport={{once: true}}
                    >
                        언제 어디서나 안전하고 편리하게 주주총회에 참석하세요
                    </motion.p>

                    <motion.button
                        className="hero-button"
                        onClick={() => navigate('/schedule')}
                        initial={{opacity: 0, y: 40}}
                        whileInView={{opacity: 1, y: 0}}
                        transition={{duration: 0.6, delay: 0.4}}
                        viewport={{once: true}}
                    >
                        시작하기
                    </motion.button>
                </div>


                {/* Section 2 */}
                <div className="section section--blue">
                    {/* 제목 */}
                    <motion.h1
                        className="section-title-1"
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        예정된 주주총회
                    </motion.h1>

                    {/* 설명 */}
                    <motion.p
                        className="section-desc"
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        viewport={{ once: true }}
                    >
                        다가오는 주주총회 일정을 확인해보세요
                    </motion.p>

                    {loading ? (
                        <p>불러오는 중...</p>
                    ) : error ? (
                        <p>{error}</p>
                    ) : (
                        <>
                            {/* 카드 목록 */}
                            <motion.div
                                className="card-wrapper"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.3 }}
                            >
                                {pagedMeetings.map((meeting, index) => (
                                    <motion.div
                                        key={meeting.meetingId}
                                        className="card1"
                                        variants={{
                                            hidden: { opacity: 0 },
                                            visible: {
                                                opacity: 1,
                                                transition: {
                                                    duration: 0.6,
                                                    delay: 0.6 + index * 0.2, // ✅ 제목/설명 끝나고 카드 등장
                                                },
                                            },
                                        }}
                                    >
                                        <div className="card-content">
                                            <div className="card-header">
                                                <div>{dayjs(meeting.datetime).format('YYYY.MM.DD HH:mm')}</div>
                                                <div className="card-status">{meeting.status}</div>
                                            </div>
                                            <div className="card-title">{meeting.title}</div>
                                            <div className="card-text">{meeting.description}</div>
                                        </div>

                                        <button
                                            className="card-button"
                                            onClick={() => navigate(`/Schedule/${meeting.meetingId}`)}
                                        >
                                            상세보기
                                        </button>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* 페이지 네비게이션 */}
                            <motion.div
                                className="card-pagination"
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: lastCardDelay + 0.4 }}
                                viewport={{ once: true, amount: 0.3 }}
                            >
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
                            </motion.div>
                        </>
                    )}
                </div>


                {/* Section 3 */}
                <div className="section section--light">
                    {/* 제목 */}
                    <motion.h2
                        className="section-title-1"
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true, amount: 0.3 }}
                    >
                        주요 서비스
                    </motion.h2>

                    {/* 설명 */}
                    <motion.p
                        className="section-desc"
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        viewport={{ once: true, amount: 0.3 }}
                    >
                        의사당이 제공하는 핵심 기능들을 확인해보세요
                    </motion.p>

                    {/* 카드 */}
                    <motion.div
                        className="card-wrapper"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.3 }}
                    >
                        {cardData.map((card, index) => (
                            <motion.div
                                key={index}
                                className="card2"
                                variants={{
                                    hidden: { opacity: 0 },
                                    visible: {
                                        opacity: 1,
                                        transition: {
                                            duration: 0.6,
                                            delay: 0.6 + index * 0.2, // ✅ 동일하게 0.8초 후부터 순차 등장
                                        },
                                    },
                                }}
                            >
                                <div className="card-top">
                                    <div className="card-icon">{card.icon}</div>
                                    <div className="card-title">{card.title}</div>
                                </div>
                                <div className="card-text">{card.text}</div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>

                {/* Section 4 */}
                <div className="section section--bottom">
                    <motion.div
                        className="cta-wrapper"
                        initial={{opacity: 0, y: 40}}
                        whileInView={{opacity: 1, y: 0}}
                        transition={{duration: 0.6}}
                        viewport={{once: true, amount: 0.3}}
                    >
                        <motion.h2
                            className="section-title-2"
                            initial={{opacity: 0, y: 30}}
                            whileInView={{opacity: 1, y: 0}}
                            transition={{duration: 0.6}}
                            viewport={{once: true}}
                        >
                            지금 시작하세요
                        </motion.h2>

                        <motion.p
                            className="section-desc2"
                            initial={{opacity: 0, y: 30}}
                            whileInView={{opacity: 1, y: 0}}
                            transition={{duration: 0.6, delay: 0.2}}
                            viewport={{once: true}}
                        >
                            의사당과 함께 더 스마트한 주주총회를 시작해보세요
                        </motion.p>

                        <motion.div
                            className="btn"
                            initial={{opacity: 0, y: 30}}
                            whileInView={{opacity: 1, y: 0}}
                            transition={{duration: 0.6, delay: 0.4}}
                            viewport={{once: true}}
                        >
                            <button className="bottom-button1" onClick={() => navigate('/createmeeting')}>
                                총회 생성하기
                            </button>
                            <button className="bottom-button2">서비스 문의</button>
                        </motion.div>
                    </motion.div>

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
