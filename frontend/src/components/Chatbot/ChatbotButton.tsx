import React, {useState, useRef, useEffect} from 'react';
import axios from 'axios';
import chatbotimage from '../../assets/images/chatbotimage.png';
import ximage from '../../assets/images/Ximage-removebg-preview.png';
import '../../styles/ChatbotButton.css';
import {AnimatePresence, motion} from 'framer-motion';

// 1) 메시지 타입
interface Message {
    role: 'user' | 'bot' | 'loading';
    content: string;
}

const MIN_W = 260;
const MIN_H = 320;
const MAX_W = 560;
const MAX_H = 720;

const ChatbotButton: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: '안녕하세요! \n저는 상법 전문 AI 챗봇입니다. \n궁금한 점을 물어보세요.' },
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const chatBodyRef = useRef<HTMLDivElement>(null);

    // 멀티라인 입력
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isComposing, setIsComposing] = useState(false);

    // 창 크기(오른쪽·아래 고정): 왼쪽 상단에서 드래그로 조절
    const [size, setSize] = useState({ w: 300, h: 400 });
    const resizingRef = useRef(false);
    const startRef = useRef({ x: 0, y: 0, w: 300, h: 400 });

    // 2) 자동 스크롤
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    // 입력값 바뀔 때 자동 높이 조절 (최소 28px, 최대 100px)
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;

        const MIN = 28;   // 한 줄 높이
        const MAX = 100;  // 최대 높이 (그 이상은 스크롤)

        el.style.boxSizing = 'border-box';
        el.style.height = 'auto';                 // 내용 측정을 위해 초기화
        const next = Math.max(MIN, Math.min(el.scrollHeight, MAX));
        el.style.height = `${next}px`;
    }, [inputMessage, isOpen]);

    // 3) 챗봇 창 애니메이션 Variant
    const panelVariants = {
        hidden: { y: 40, opacity: 0, scale: 0.98 },
        visible: { y: 0, opacity: 1, scale: 1 },
        exit: { y: 40, opacity: 0, scale: 0.98 },
    };

    // Enter(전송) / Shift+Enter(줄바꿈)
    const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
        if (isComposing) return;               // 한글 조합 중이면 무시
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();                  // textarea 기본 줄바꿈 방지
            const form = (e.currentTarget.closest('form') as HTMLFormElement | null);
            form?.requestSubmit();
        }
    };

    // 4) 메시지 전송
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        const userMessage: Message = { role: 'user', content: inputMessage };
        setMessages((prev) => [...prev, userMessage, { role: 'loading', content: '...' }]);
        setInputMessage('');

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/chat`,
                { message: userMessage.content },
                { withCredentials: true }
            );

            const botMessage: Message = { role: 'bot', content: response.data.answer };
            setMessages((prev) => [...prev.slice(0, -1), botMessage]); // 로딩 → 답변 치환
        } catch (error) {
            console.error('Chat API error:', error);
            const errorMessage: Message = {
                role: 'bot',
                content: '오류가 발생했습니다. \n잠시 후 다시 시도해주세요.',
            };
            setMessages((prev) => [...prev.slice(0, -1), errorMessage]); // 로딩 → 에러 치환
        }
    };

    // 왼쪽 상단 리사이즈 핸들: 드래그 시작
    const startResizeTopLeft: React.MouseEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();
        e.stopPropagation();
        resizingRef.current = true;
        startRef.current = { x: e.clientX, y: e.clientY, w: size.w, h: size.h };
        // 드래그 중 커서 및 선택 방지
        document.body.style.cursor = 'nwse-resize';
        (document.body.style as any).userSelect = 'none';
    };

    // 드래그 중
    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!resizingRef.current) return;
            const dx = startRef.current.x - e.clientX; // 핸들을 왼쪽으로 당기면 + (폭 증가)
            const dy = startRef.current.y - e.clientY; // 핸들을 위로 올리면 + (높이 증가)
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

    return (
        <>
            {/* 채팅창 */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* 바깥 클릭용 백드롭 */}
                        <motion.div
                            className="chatbot-backdrop"
                            onClick={() => setIsOpen(false)}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            aria-hidden="true"
                        />

                        {/* 챗봇 창 */}
                        <motion.div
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
                            {/* 왼쪽 상단 리사이즈 핸들 */}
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

            {/* 플로팅 버튼 */}
            <motion.button
                className="chatbot-btn"
                onClick={() => setIsOpen(!isOpen)}
                whileTap={{ scale: 0.95 }}
                aria-expanded={isOpen}
                aria-controls="chatbot-window"
            >
                <img src={chatbotimage} alt="챗봇 열기" />
            </motion.button>
        </>
    );
};

export default ChatbotButton;
