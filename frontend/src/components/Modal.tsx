// src/components/Modal.tsx
import React from 'react';
import '../styles/Modal.css';

interface ModalProps {
    title: string;
    children: React.ReactNode;
    onClose: () => void;
}

const Modal: React.FC<ModalProps> = ({ title, children, onClose }) => {
    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-icon" onClick={onClose}>
                    &times;
                </button>
                <h3 className="modal-title">{title}</h3>
                <div className="modal-content">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
