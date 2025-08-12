import React, {useState} from 'react';
import chatbotimage from '../../assets/images/chatbotimage.png';
import ximage from '../../assets/images/Ximage-removebg-preview.png'
import '../../styles/ChatbotButton.css';

const ChatbotButton: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* 채팅창 */}
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <span>챗봇</span>
                        <img
                            src={ximage}
                            alt="닫기"
                            className="chatbot-close"
                            onClick={() => setIsOpen(false)}
                        />
                    </div>
                    <div className="chatbot-body">
                        <div className="chat-message bot">
                            안녕하세요! 무엇을 도와드릴까요?
                        </div>
                        <div className="chat-message user">
                            회의 일정 알려줘
                        </div>
                    </div>
                    <div className="chatbot-footer">
                        <input type="text" placeholder="메시지를 입력하세요..."/>
                        <button>전송</button>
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
