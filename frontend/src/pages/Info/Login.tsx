import React, { useState } from 'react';
import kakaoLogin from '../../assets/images/kakao_login_medium_wide.png';
import naverLogin from '../../assets/images/btnG_아이콘원형.png';
import googleLogin from '../../assets/images/web_neutral_rd_na@1x.png'
import '../../styles/Login.css';

const Login: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('로그인 시도:', { username, password });
        // 여기에 실제 로그인 요청 로직 추가 (API 연동 등)
    };

    return (
        <div className="login-section">
            <h2 className="login-title">로그인</h2>
            <div className="login-box">
                <form className="form" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="username"
                        placeholder="아이디"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="비밀번호"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <button type="submit">로그인</button>
                </form>
                <div>
                    <hr/>
                </div>

                <div className="social-login">
                    <a href={`${import.meta.env.VITE_BACKEND_BASE_URL}/oauth2/authorization/kakao`}>
                        <img src={kakaoLogin} alt="카카오 로그인 버튼" />
                    </a>
                    <a href={`${import.meta.env.VITE_BACKEND_BASE_URL}/oauth2/authorization/naver`}>
                        <div className="naverLogin">
                            <img src={naverLogin} alt=""/>
                            네이버 로그인
                        </div>
                    </a>
                    <a href={`${import.meta.env.VITE_BACKEND_BASE_URL}/oauth2/authorization/google`}>
                        <div className="googleLogin">
                            <img src={googleLogin} alt=""/>
                            구글로 로그인
                        </div>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Login;
