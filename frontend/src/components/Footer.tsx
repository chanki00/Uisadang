import React, { useState } from 'react';
import Modal from '../components/Modal';
import "../styles/Footer.css";

function Footer() {
    const [modalType, setModalType] = useState<null | 'privacy' | 'terms'>(null);

    const handleOpenModal = (type: 'privacy' | 'terms') => {
        setModalType(type);
    };

    const handleCloseModal = () => {
        setModalType(null);
    };

    return (
        <>
            <footer className="footer">
                <div className="footer-left">
                    <div className="footer-content">ⓒ 2025 Uisadang. All rights reserved</div>
                </div>
                <div className="footer-right">
                    <a onClick={() => handleOpenModal('privacy')} className="cursor">개인정보처리방침</a>
                    <a onClick={() => handleOpenModal('terms')} className="cursor">이용약관</a>
                    <a href="#">고객센터</a>
                </div>
            </footer>

            {modalType && (
                <Modal
                    title={modalType === 'privacy' ? '개인정보처리방침' : '이용약관'}
                    onClose={handleCloseModal}
                >
                    <p>
                        {modalType === 'privacy'
                            ? '여기에 개인정보처리방침 내용을 입력하세요.'
                            : '여기에 이용약관 내용을 입력하세요.'}
                    </p>
                </Modal>
            )}
        </>
    );
}

export default Footer;
