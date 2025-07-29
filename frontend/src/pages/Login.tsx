import React from 'react';
import kakaoLogin from '../assets/images/kakao_login_medium_wide.png';
import naverLogin from '../assets/images/btnG_완성형.png';
import googleLogin from '../assets/images/web_light_sq_ctn.svg';
import '../styles/Login.css';

const Login: React.FC = () => {
    return (
        <div className="login-section">
            <h2 className="login-title">로그인</h2>
            <div className="login-box">
                <a href=""><img src={kakaoLogin} alt="카카오 로그인 버튼" /></a>
                <a href=""><img src={naverLogin} alt="네이버 로그인 버튼" /></a>
                <a href=""><img src={googleLogin} alt="구글 로그인 버튼" /></a>
            </div>
        </div>
    );
};

export default Login;
