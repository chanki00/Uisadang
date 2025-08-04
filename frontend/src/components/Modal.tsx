import React from 'react';
import '../styles/Modal.css';

interface ModalProps {
    title ?: string;
    onClose: () => void;
    children: React.ReactNode;
    className?: string;
}

const Modal: React.FC<ModalProps> = ({ title,  onClose, children, className = '' }) => {
    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className={`modal-box ${className}`} onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-icon" onClick={onClose}>
                    &times;
                </button>
                {title && <h3 className="modal-title">{title}</h3>}
                <div className="modal-content">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
