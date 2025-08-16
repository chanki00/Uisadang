import React, { useState } from 'react';
import kakaoLogin from '../../assets/images/kakao_login_medium_wide.png';
import naverLogin from '../../assets/images/naverlogin.png';
import googleLogin from '../../assets/images/googlelogin.png'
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

            <div className="login-box">
                <img src="/logo.png" className="login-img"/>
                <div className="social-login">
                    <a href={`${import.meta.env.VITE_BACKEND_BASE_URL}/oauth2/authorization/kakao`}>
                        <img src={kakaoLogin} alt="카카오 로그인 버튼" />
                    </a>
                    <a href={`${import.meta.env.VITE_BACKEND_BASE_URL}/oauth2/authorization/naver`}>
                        <div className="naverLogin">
                            <img src={naverLogin} alt=""/>
                        </div>
                    </a>
                    <a href={`${import.meta.env.VITE_BACKEND_BASE_URL}/oauth2/authorization/google`}>
                        <div className="googleLogin">
                            <img src={googleLogin} alt=""/>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Login;
