import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios'; // axios import
import chatbotimage from '../../assets/images/chatbotimage.png';
import ximage from '../../assets/images/Ximage-removebg-preview.png';
import '../../styles/ChatbotButton.css';

// 1. 메시지 객체의 타입을 정의합니다.
interface Message {
  role: 'user' | 'bot' | 'loading'; // 로딩 상태 추가
  content: string;
}

const ChatbotButton: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    
    // 2. 채팅 관련 상태 변수들을 추가합니다.
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: '안녕하세요! 저는 상법 전문 AI 챗봇입니다. 궁금한 점을 물어보세요.' }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const chatBodyRef = useRef<HTMLDivElement>(null); // 자동 스크롤을 위한 ref

    // 3. 메시지 목록이 업데이트될 때마다 맨 아래로 자동 스크롤합니다.
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages]);

    // 4. 메시지를 전송하는 API 호출 함수를 작성합니다.
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault(); // form의 기본 새로고침 동작 방지
        if (!inputMessage.trim()) return; // 입력된 메시지가 없으면 전송하지 않음

        const userMessage: Message = { role: 'user', content: inputMessage };
        setMessages(prev => [...prev, userMessage, { role: 'loading', content: '...' }]);
        setInputMessage('');

        try {
            // TODO: 실제 서비스에서는 로그인 시 저장한 토큰을 사용해야 합니다.
            // const accessToken = localStorage.getItem('accessToken');
            const accessToken = "YOUR_JWT_ACCESS_TOKEN"; // 테스트용 임시 토큰

            if (!accessToken) {
                // 토큰이 없는 경우 에러 처리
                const errorMessage: Message = { role: 'bot', content: '로그인이 필요합니다.' };
                setMessages(prev => [...prev.slice(0, -1), errorMessage]);
                return;
            }

            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/chat`, // 백엔드 API 엔드포인트
                { message: inputMessage }, // 요청 본문
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}` // 인증 헤더
                    }
                }
            );

            const botMessage: Message = { role: 'bot', content: response.data.answer };
            setMessages(prev => [...prev.slice(0, -1), botMessage]); // 로딩 메시지를 실제 답변으로 교체

        } catch (error) {
            console.error("Chat API error:", error);
            const errorMessage: Message = { role: 'bot', content: '오류가 발생했습니다. 잠시 후 다시 시도해주세요.' };
            setMessages(prev => [...prev.slice(0, -1), errorMessage]); // 로딩 메시지를 에러 메시지로 교체
        }
    };

    return (
        <>
            {/* 채팅창 */}
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <span>상법 전문 챗봇</span>
                        <img
                            src={ximage}
                            alt="닫기"
                            className="chatbot-close"
                            onClick={() => setIsOpen(false)}
                        />
                    </div>
                    {/* 5. 메시지 목록을 동적으로 렌더링합니다. */}
                    <div className="chatbot-body" ref={chatBodyRef}>
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-message ${msg.role}`}>
                                {msg.content}
                            </div>
                        ))}
                    </div>
                    {/* 6. 입력 폼과 전송 버튼을 연결합니다. */}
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
                </div>
            )}

            {/* 플로팅 버튼 */}
            <button className="chatbot-btn" onClick={() => setIsOpen(!isOpen)}>
                <img src={chatbotimage} alt="챗봇이미지"/>
            </button>
        </>
    );
};

export default ChatbotButton;

