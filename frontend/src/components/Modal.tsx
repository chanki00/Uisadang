import React from 'react';
import '../styles/Modal.css';

interface ModalProps {
    title: string;
    content: string;
    onClose: () => void;
}

const Modal: React.FC<ModalProps> = ({ title, content, onClose }) => {
    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-icon" onClick={onClose}>
                    &times;
                </button>
                <h3 className="modal-title">{title}</h3>
                <div className="modal-content">{content}</div>
            </div>
        </div>
    );
};

export default Modal;
