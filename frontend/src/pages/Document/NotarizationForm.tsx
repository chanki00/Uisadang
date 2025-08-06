import React from 'react';

interface NotarizationFormProps {
    principalName: string;
    nationality: string;
    proxyName: string;
    weeks: string;
    onChangePrincipal: (v: string) => void;
    onChangeNation: (v: string) => void;
    onChangeProxy: (v: string) => void;
    onChangeWeeks: (v: string) => void;
}

const NotarizationForm: React.FC<NotarizationFormProps> = ({
    principalName,
    nationality,
    proxyName,
    weeks,
    onChangePrincipal,
    onChangeNation,
    onChangeProxy,
    onChangeWeeks,
}) => {
    return (
        <>
            <div className="form-section">
                <label className="form-label">위임자 성명</label>
                <input className="form-input" value={principalName} onChange={(e) => onChangePrincipal(e.target.value)} />
            </div>
            <div className="form-section">
                <label className="form-label">국적</label>
                <input className="form-input" value={nationality} onChange={(e) => onChangeNation(e.target.value)} />
            </div>
            <div className="form-section">
                <label className="form-label">공증기관</label>
                <input className="form-input" value={proxyName} onChange={(e) => onChangeProxy(e.target.value)} />
            </div>
            <div className="form-section">
                <label className="form-label">위임받은 주식 수</label>
                <input className="form-input" value={weeks} onChange={(e) => onChangeWeeks(e.target.value)} />
            </div>
        </>
    );
};

export default NotarizationForm;
