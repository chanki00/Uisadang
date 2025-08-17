import React, { useState, useRef, useEffect } from 'react';
import axios, { AxiosError } from 'axios';
import chatbotimage from '../../assets/images/chatbotimage.png';
import ximage from '../../assets/images/Ximage-removebg-preview.png';
import '../../styles/ChatbotButton.css';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext'; // 네 프로젝트에 맞는 경로

interface Message {
    role: 'user' | 'bot' | 'loading';
    content: string;
}

const MIN_W = 260;
const MIN_H = 320;
const MAX_W = 560;
const MAX_H = 720;

type TeaserState = 'hidden' | 'collapsed' | 'expanded';

const ChatbotButton: React.FC = () => {

    const nav = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: '안녕하세요! \n저는 상법 전문 토변호사 입니다. \n궁금한 점을 물어보세요!' },
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const chatBodyRef = useRef<HTMLDivElement>(null);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isComposing, setIsComposing] = useState(false);

    const [size, setSize] = useState({ w: 300, h: 400 });
    const resizingRef = useRef(false);
    const startRef = useRef({ x: 0, y: 0, w: 300, h: 400 });

    /* ---------- 자동 티저(원→타원→원) ---------- */
    const [teaserState, setTeaserState] = useState<TeaserState>('hidden');
    const teaserText = '안녕하세요! 오늘도 좋은 하루 보내세요!';

    useEffect(() => {
        if (isOpen) return;
        if (sessionStorage.getItem('chat_teaser_seen') === '1') return;

        // 처음부터 '원' 상태로 표시
        setTeaserState('collapsed');

        // 4초 후 '타원'으로 확장
        const tExpand = setTimeout(() => {
            setTeaserState('expanded');

            // 5초 유지 후 원으로 축소 → 숨김
            const tCollapseStart = setTimeout(() => {
                setTeaserState('collapsed');

                const tHide = setTimeout(() => {
                    setTeaserState('hidden');
                    // sessionStorage.setItem('chat_teaser_seen', '1');
                }, 400); // 축소 애니메이션 시간
                return () => clearTimeout(tHide);
            }, 5000);

            return () => clearTimeout(tCollapseStart);
        }, 4000);

        return () => clearTimeout(tExpand);
    }, [isOpen]);

    const dismissTeaser = () => {
        setTeaserState('collapsed');
        setTimeout(() => {
            setTeaserState('hidden');
            sessionStorage.setItem('chat_teaser_seen', '1');
        }, 300);
    };

    const openFromTeaser = () => {
        setIsOpen(true);
        setTeaserState('hidden');
        sessionStorage.setItem('chat_teaser_seen', '1');
    };
    /* ------------------------------------------- */

    // 자동 스크롤
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    // 멀티라인 입력 높이 자동
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        const MIN = 28;
        const MAX = 100;
        el.style.boxSizing = 'border-box';
        el.style.height = 'auto';
        const next = Math.max(MIN, Math.min(el.scrollHeight, MAX));
        el.style.height = `${next}px`;
    }, [inputMessage, isOpen]);

    const panelVariants = {
        hidden: { y: 40, opacity: 0, scale: 0.98 },
        visible: { y: 0, opacity: 1, scale: 1 },
        exit: { y: 40, opacity: 0, scale: 0.98 },
    };

    const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
        if (isComposing) return;
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const form = (e.currentTarget.closest('form') as HTMLFormElement | null);
            form?.requestSubmit();
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        // 🔐 미로그인 가드
        if (!user) {
            setMessages(prev => [
                ...prev,
                { role: 'user', content: inputMessage },
                {
                    role: 'bot',
                    content: '현재 로그인 상태가 아닙니다.\n로그인 해주세요.',
                },
            ]);
            setInputMessage('');
            return; // ✅ 더 이상 진행하지 않음
        }

        // (이 아래는 기존 로직 그대로)
        const userMessage: Message = { role: 'user', content: inputMessage };
        setMessages(prev => [...prev, userMessage, { role: 'loading', content: '...' }]);
        setInputMessage('');

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/chat`,
                { message: userMessage.content },
                { withCredentials: true }
            );
            const botMessage: Message = { role: 'bot', content: response.data.answer };
            setMessages(prev => [...prev.slice(0, -1), botMessage]);
        } catch (error) {
            const status = (error as AxiosError)?.response?.status;
            if (status === 401) {
                setMessages(prev => [
                    ...prev.slice(0, -1),
                    { role: 'bot', content: '현재 로그인 상태가 아닙니다.\n로그인을 해주세요.' },
                ]);
                return;
            }

            console.error('Chat API error:', error);
            setMessages(prev => [
                ...prev.slice(0, -1),
                { role: 'bot', content: '오류가 발생했습니다. \n잠시 후 다시 시도해주세요.' },
            ]);
        }
    };
    
    // 왼쪽 상단 리사이즈 핸들
    const startResizeTopLeft: React.MouseEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();
        e.stopPropagation();
        resizingRef.current = true;
        startRef.current = { x: e.clientX, y: e.clientY, w: size.w, h: size.h };
        document.body.style.cursor = 'nwse-resize';
        (document.body.style as any).userSelect = 'none';
    };

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!resizingRef.current) return;
            const dx = startRef.current.x - e.clientX;
            const dy = startRef.current.y - e.clientY;
            let newW = startRef.current.w + dx;
            let newH = startRef.current.h + dy;
            newW = Math.min(Math.max(newW, MIN_W), MAX_W);
            newH = Math.min(Math.max(newH, MIN_H), MAX_H);
            setSize({ w: newW, h: newH });
        };
        const onUp = () => {
            if (!resizingRef.current) return;
            resizingRef.current = false;
            document.body.style.cursor = '';
            (document.body.style as any).userSelect = '';
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
    }, [size.w, size.h]);

    // 티저 모션(원 ↔ 타원)
    const teaserVariants = {
        collapsed: {
            width: 70,
            height: 70,
            borderRadius: 35,
            right: 30,
            bottom: 30,
            transition: { duration: 0.35, ease: 'easeOut' }
        },
        expanded: {
            width: 380,
            height: 72,
            borderRadius: 36,
            right: 30,
            bottom: 30,
            transition: { duration: 0.45, ease: 'easeOut' }
        }
    } as const;

    return (
        <>
            {/* ✨ 자동 티저 배너 (버튼 대신 표시) */}
            <AnimatePresence>
                {teaserState !== 'hidden' && !isOpen && (
                    <motion.div
                        className="chatbot-teaser"
                        initial="collapsed"
                        animate={teaserState}
                        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
                        variants={teaserVariants}
                        onClick={openFromTeaser}
                        role="button"
                        aria-label="챗봇 안내 보기"
                    >

                        {/* 원 상태 */}
                        {teaserState === 'collapsed' && (
                            <img
                                src={chatbotimage}
                                alt=""
                                className="teaser-icon-collapsed"
                                aria-hidden="true"
                            />
                        )}

                        {/* 타원 상태 */}
                        {teaserState === 'expanded' && (
                            <>
                                <img
                                    src={chatbotimage}
                                    alt=""
                                    className="teaser-avatar-img"
                                    aria-hidden="true"
                                />
                                <motion.div
                                    className="teaser-text"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    {teaserText}
                                </motion.div>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 채팅창 */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            className="chatbot-backdrop"
                            onClick={() => setIsOpen(false)}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            aria-hidden="true"
                        />
                        <motion.div
                            id="chatbot-window"
                            className="chatbot-window"
                            role="dialog"
                            aria-modal="true"
                            aria-label="토변호사"
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            variants={panelVariants}
                            transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
                            style={{ width: size.w, height: size.h, right: 50, bottom: 110 }}
                        >
                            <div
                                className="resize-handle-tl"
                                onMouseDown={startResizeTopLeft}
                                title="드래그해서 크기 조절"
                                aria-label="창 크기 조절"
                            />

                            <div className="chatbot-header">
                                <div className="header-left">
                                    <div className="title-row">
                                        <span className="chatbot-title">토변호사</span>
                                    </div>
                                    <div className="status-row">
                                        <span className="status-dot" aria-hidden="true"></span>
                                        <span className="status-text">보통 몇 분 내에 응답합니다.</span>
                                    </div>
                                </div>
                                <img
                                    src={ximage}
                                    alt="닫기"
                                    className="chatbot-close"
                                    onClick={() => setIsOpen(false)}
                                />
                            </div>

                            <div className="chatbot-body" ref={chatBodyRef}>
                                {messages.map((msg, index) => (
                                    <div key={index} className={`chat-message ${msg.role}`}>
                                        {msg.content}
                                    </div>
                                ))}
                            </div>

                            <div className="chatbot-footer">
                                <form
                                    onSubmit={handleSendMessage}
                                    style={{ display: 'flex', width: '100%', gap: 8, alignItems: 'flex-end' }}
                                >
                  <textarea
                      ref={textareaRef}
                      placeholder="메시지를 입력하세요"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onCompositionStart={() => setIsComposing(true)}
                      onCompositionEnd={() => setIsComposing(false)}
                      rows={1}
                      className="chatbot-textarea"
                  />
                                    <button type="submit">전송</button>
                                </form>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* 플로팅 버튼: 티저가 없거나(=hidden) 챗봇이 열려 있을 때만 노출 */}
            {(teaserState === 'hidden' || isOpen) && (
                <motion.button
                    className="chatbot-btn"
                    onClick={() => { setIsOpen(!isOpen); dismissTeaser(); }}
                    whileTap={{ scale: 0.95 }}
                    aria-expanded={isOpen}
                    aria-controls="chatbot-window"
                >
                    <img src={chatbotimage} alt="챗봇 열기" />
                </motion.button>
            )}
        </>
    );
};

export default ChatbotButton;
