import React from 'react';

const Main: React.FC = () => {
    return (
        <>
            <div className="section section--light">
                <div className="section-title-1">온라인 주주총회의 새로운 시작</div>
                <div className="section-desc">
                    전자주주총회 시스템으로 언제 어디서나 안전하고 편리하게 주주총회에 참석하세요
                </div>
                <button className="hero-button">시작하기</button>
            </div>

            <div className="section section--blue">
                <div className="section-title">예정된 주주총회</div>
                <div className="section-desc">다가오는 주주총회 일정을 확인해보세요</div>

                <div className="card-wrapper">
                    {[1, 2, 3].map((_, i: number) => (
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

            <div className="section section--light">
                <div className="section-title">주요 서비스</div>
                <div className="section-desc">온라인 주총장이 제공하는 핵심 기능들을 확인해보세요</div>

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

            <div className="section section--bottom">
                <div className="section-title-2">지금 시작하세요</div>
                <div className="section-desc2">
                    온라인 주총장과 함께 더 스마트한 주주총회를 경험해보세요
                </div>
                <div className="btn">
                    <button className="bottom-button1">무료 체험하기</button>
                    <button className="bottom-button2">서비스 문의</button>
                </div>
            </div>
        </>
    );
};

export default Main;
