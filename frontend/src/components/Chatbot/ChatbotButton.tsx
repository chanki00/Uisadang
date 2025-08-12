import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import chatbotimage from '../../assets/images/chatbotimage.png';
import ximage from '../../assets/images/Ximage-removebg-preview.png';
import '../../styles/ChatbotButton.css';
import { AnimatePresence, motion } from 'framer-motion';

// 1) 메시지 타입
interface Message {
    role: 'user' | 'bot' | 'loading';
    content: string;
}

const ChatbotButton: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: '안녕하세요! 저는 상법 전문 AI 챗봇입니다. 궁금한 점을 물어보세요.' },
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const chatBodyRef = useRef<HTMLDivElement>(null);

    // 2) 자동 스크롤
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    // 3) 챗봇 창 애니메이션 Variant
    const panelVariants = {
        hidden: { y: 40, opacity: 0, scale: 0.98 },
        visible: { y: 0, opacity: 1, scale: 1 },
        exit: { y: 40, opacity: 0, scale: 0.98 },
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
                { withCredentials: true } // 쿠키 세션 사용
            );

            const botMessage: Message = { role: 'bot', content: response.data.answer };
            setMessages((prev) => [...prev.slice(0, -1), botMessage]); // 로딩 → 답변 치환
        } catch (error) {
            console.error('Chat API error:', error);
            const errorMessage: Message = {
                role: 'bot',
                content: '오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
            };
            setMessages((prev) => [...prev.slice(0, -1), errorMessage]); // 로딩 → 에러 치환
        }
    };

    return (
        <>
            {/* 채팅창 */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="chatbot-window"
                        role="dialog"
                        aria-modal="true"
                        aria-label="상법 전문 챗봇"
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        variants={panelVariants}
                        transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
                    >
                        <div className="chatbot-header">
                            <span>상법 전문 챗봇</span>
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
                            <form onSubmit={handleSendMessage} style={{ display: 'flex', width: '100%' }}>
                                <input
                                    type="text"
                                    placeholder="메시지를 입력하세요..."
                                    value={inputMessage}
                                    onChange={(e) => setInputMessage(e.target.value)}
                                />
                                <button type="submit">전송</button>
                            </form>
                        </div>
                    </motion.div>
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
