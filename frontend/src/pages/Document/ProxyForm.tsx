import React from 'react';

interface ProxyFormProps {
    authenticated: boolean;
    weeks: string;
    onAuthenticate: () => void;
    onChangeWeeks: (value: string) => void;
}

const ProxyForm: React.FC<ProxyFormProps> = ({ authenticated, weeks, onAuthenticate, onChangeWeeks }) => {
    return (
        <>
            <div className="form-section">
                <button type="button" className="submit-button" onClick={onAuthenticate}>
                    PASS 인증하기
                </button>
            </div>
            <div className="form-section">
                <label className="form-label">위임받은 주식 수</label>
                <input className="form-input" value={weeks} onChange={(e) => onChangeWeeks(e.target.value)} />
            </div>
        </>
    );
};

export default ProxyForm;