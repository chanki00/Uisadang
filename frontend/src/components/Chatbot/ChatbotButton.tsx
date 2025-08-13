import React, {useState, useRef, useEffect} from 'react';
import axios from 'axios';
import chatbotimage from '../../assets/images/chatbotimage.png';
import ximage from '../../assets/images/Ximage-removebg-preview.png';
import '../../styles/ChatbotButton.css';
import {AnimatePresence, motion} from 'framer-motion';

interface Message {
    // role: 메시지 주체 (사용자 / 봇 / 로딩상태)
    role: 'user' | 'bot' | 'loading';
    // content: 실제 메시지 텍스트
    content: string;
}

const ChatbotButton: React.FC = () => {
    // 챗봇 창 열림 여부 상태
    const [isOpen, setIsOpen] = useState(false);

    // 대화 메시지 목록 상태 (초기값: 봇의 환영 메시지)
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: '안녕하세요! 저는 상법 전문 AI 챗봇입니다. 궁금한 점을 물어보세요.' },
    ]);

    // 사용자가 입력 중인 메시지 텍스트
    const [inputMessage, setInputMessage] = useState('');

    // 채팅창 본문 영역 DOM 참조 (스크롤 제어용)
    const chatBodyRef = useRef<HTMLDivElement>(null);

    // 입력창 textarea DOM 참조 (자동 높이 조절용)
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    /* ---------------------------
       [메시지 목록 변경 시 스크롤 제어]
       - messages가 업데이트되면 chatBodyRef의 scrollTop을 scrollHeight로 맞춤
       - 항상 최신 메시지가 보이도록 자동 스크롤
    ----------------------------*/
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    /* ---------------------------
       [textarea 자동 리사이즈 함수]
       - 입력 내용에 따라 높이 자동 증가
       - 최대 높이 제한(max 변수)
       - 넘치면 세로 스크롤 표시
    ----------------------------*/
    const autoResize = () => {
        const el = textareaRef.current;
        if (!el) return;

        el.style.height = 'auto'; // 높이 초기화 후 계산
        const max = 120;           // 최대 높이(px)
        el.style.height = Math.min(el.scrollHeight, max) + 'px';
        el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
    };

    // inputMessage나 isOpen 상태 변경 시 textarea 높이 재계산
    useEffect(() => {
        autoResize();
    }, [inputMessage, isOpen]);

    /* ---------------------------
       [챗봇 창 애니메이션 설정]
       - hidden: 초기 숨김 상태
       - visible: 표시 상태
       - exit: 닫힐 때 상태
    ----------------------------*/
    const panelVariants = {
        hidden: { y: 40, opacity: 0, scale: 0.98 },
        visible: { y: 0, opacity: 1, scale: 1 },
        exit: { y: 40, opacity: 0, scale: 0.98 },
    };

    /* ---------------------------
       [메시지 전송 로직]
       1) 기본 submit 동작 막기
       2) 빈 문자열이면 return
       3) 사용자 메시지 → messages에 추가
       4) 로딩 상태 메시지(...)도 함께 추가
       5) axios로 서버에 POST 요청
       6) 성공: 로딩 메시지를 봇 응답으로 교체
       7) 실패: 로딩 메시지를 에러 안내로 교체
    ----------------------------*/
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim()) return; // 빈 메시지 방지

        // 사용자 메시지 객체 생성
        const userMessage: Message = { role: 'user', content: inputMessage };

        // 기존 메시지 배열에 사용자 메시지와 로딩 메시지 추가
        setMessages((prev) => [...prev, userMessage, { role: 'loading', content: '...' }]);
        setInputMessage(''); // 입력창 비우기

        try {
            // 서버로 메시지 전송
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/chat`,
                { message: userMessage.content },
                { withCredentials: true } // 쿠키 기반 세션 사용
            );

            // 봇 응답 메시지 객체 생성
            const botMessage: Message = { role: 'bot', content: response.data.answer };

            // 마지막 로딩 메시지를 봇 응답으로 교체
            setMessages((prev) => [...prev.slice(0, -1), botMessage]);
        } catch (error) {
            console.error('Chat API error:', error);

            // 에러 안내 메시지 객체 생성
            const errorMessage: Message = {
                role: 'bot',
                content: '오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
            };

            // 마지막 로딩 메시지를 에러 메시지로 교체
            setMessages((prev) => [...prev.slice(0, -1), errorMessage]);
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
                        transition={{type: 'tween', duration: 0.25, ease: 'easeOut'}}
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
                            <form onSubmit={handleSendMessage} className="chatbot-form">
                                <textarea ref={textareaRef}
                                          rows={1}                         // 한 줄부터 시작
                                          placeholder="메시지를 입력하세요..."
                                          value={inputMessage}
                                          onChange={(e) => setInputMessage(e.target.value)}
                                          onInput={autoResize}            // 타이핑 시 자동 리사이즈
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
                whileTap={{scale: 0.95}}
                aria-expanded={isOpen}
                aria-controls="chatbot-window"
            >
                <img src={chatbotimage} alt="챗봇 열기"/>
            </motion.button>
        </>
    );
};

export default ChatbotButton;
