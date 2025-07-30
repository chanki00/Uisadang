import React from 'react';
import "../styles/Footer.css";

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-left">
                <div className="footer-logo">로고</div>
                <div className="footer-content">ⓒ 2025 parliament building. All rights reserved</div>
            </div>
            <div className="footer-right">
                <a href="#">개인정보처리방침</a>
                <a href="#">이용약관</a>
                <a href="#">고객센터</a>
            </div>
        </footer>
    );
}

export default Footer;
