import React, { useEffect, useRef, useState } from 'react';
import '../styles/Main.css';
import Footer from "../components/Footer";

interface MainProps {
    isSidebarOpen: boolean;
}

const Main: React.FC<MainProps> = ({ isSidebarOpen }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [sectionIndex, setSectionIndex] = useState(0);
    const NUM_SECTIONS = 4;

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

        window.addEventListener('wheel', handleWheel, { passive: false });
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
                        전자주주총회 시스템으로 언제 어디서나 안전하고 편리하게 주주총회에 참석하세요
                    </p>
                    <button className="hero-button">시작하기</button>
                </div>

                {/* Section 2 */}
                <div className="section section--blue">
                    <h2 className="section-title">예정된 주주총회</h2>
                    <p className="section-desc">다가오는 주주총회 일정을 확인해보세요</p>
                    <div className="card-wrapper">
                        {[1, 2, 3].map((_, i) => (
                            <div key={i} className="card">
                                <div className="card-header">
                                    <div>2025.03.15</div>
                                    <div className="card-status">예정</div>
                                </div>
                                <div>
                                    <div className="card-title">삼성전자 정기주주총회</div>
                                    <div className="card-text">2024년 사업보고 및 이사 선임의 건</div>
                                </div>
                                <button className="card-button">상세보기</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Section 3 */}
                <div className="section section--light">
                    <h2 className="section-title">주요 서비스</h2>
                    <p className="section-desc">전자주주총회 의사당이 제공하는 핵심 기능들을 확인해보세요</p>
                    <div className="card-wrapper">
                        <div className="card">
                            <div className="card-icon">📋</div>
                            <div className="card-title">실시간 주주총회</div>
                            <div className="card-text">
                                온라인으로 안전하고 편리하게 주주총회 의안에 투표할 수 있습니다.
                            </div>
                        </div>
                        <div className="card">
                            <div className="card-icon">👥</div>
                            <div className="card-title">주주 관리</div>
                            <div className="card-text">
                                주주명부 확인부터 본인 인증까지 종합적인 주주 서비스를 제공합니다.
                            </div>
                        </div>
                        <div className="card">
                            <div className="card-icon">📅</div>
                            <div className="card-title">총회 관리</div>
                            <div className="card-text">
                                주주총회 생성부터 관리까지 통합된 솔루션입니다.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 4 */}
                <div className="section section--bottom">
                    <div className="cta-wrapper">
                        <h2 className="section-title-2">지금 시작하세요</h2>
                        <p className="section-desc2">전자주주총회 의사당과 함께 더 스마트한 주주총회를 경험해보세요</p>
                        <div className="btn">
                            <button className="bottom-button1">무료 체험하기</button>
                            <button className="bottom-button2">서비스 문의</button>
                        </div>
                    </div>
                    <div className="footer-wrapper">
                        <Footer />
                    </div>
                </div>
            </div>

            {/* Scroll Indicator */}
            {!isSidebarOpen && (
                <div className="scroll-indicator">
                    {[0, 1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className={`dot ${sectionIndex === i ? 'active' : ''}`}
                            onClick={() => setSectionIndex(i)}
                        />
                    ))}
                </div>
            )}
        </>
    );
};

export default Main;
