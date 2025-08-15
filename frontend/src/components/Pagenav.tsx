// src/components/Pagenav.tsx
import React from 'react';

type Props = {
    currentPage: number;
    totalPages: number;
    onChange: (page: number) => void;
    /** 메타 표시용: 총 아이템 수 */
    totalItems?: number;
    /** 메타 표시용: 현재 페이지의 시작/끝 인덱스(1-based) */
    startIndex?: number;
    endIndex?: number;
    className?: string;
};

const getPageWindow = (totalPages: number, currentPage: number, size = 7) => {
    if (totalPages <= size) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const half = Math.floor(size / 2);
    const min = Math.max(1, currentPage - half);
    const max = Math.min(totalPages, min + size - 1);
    const start = Math.max(1, max - size + 1);
    return Array.from({ length: size }, (_, i) => start + i);
};

const Pagenav: React.FC<Props> = ({
                                      currentPage,
                                      totalPages,
                                      onChange,
                                      totalItems,
                                      startIndex,
                                      endIndex,
                                      className = '',
                                  }) => {
    const windowPages = getPageWindow(totalPages, currentPage, 7);

    return (
        <nav className={`pagenav ${className}`} aria-label="페이지네이션">
            <div className="pagenav__meta">
                {typeof totalItems === 'number' && typeof startIndex === 'number' && typeof endIndex === 'number' ? (
                    <>총 {totalItems}건 · {totalItems === 0 ? 0 : startIndex}–{endIndex}</>
                ) : null}
            </div>

            <div className="pagenav__controls">
                <button
                    type="button"
                    className="page-btn"
                    onClick={() => onChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    aria-label="이전 페이지"
                >
                    ‹
                </button>

                {windowPages.map((n) => (
                    <button
                        key={n}
                        type="button"
                        className="page-btn"
                        onClick={() => onChange(n)}
                        aria-current={n === currentPage ? 'page' : undefined}
                    >
                        {n}
                    </button>
                ))}

                <button
                    type="button"
                    className="page-btn"
                    onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="다음 페이지"
                >
                    ›
                </button>
            </div>
        </nav>
    );
};

export default Pagenav;
