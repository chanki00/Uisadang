import React from 'react';

interface NotarizationFormProps {
    principalName: string;
    nationality: string;
    proxyName: string;
    jujuNum: string;
    delegatedStocks: string;
    onChangePrincipal: (v: string) => void;
    onChangeNation: (v: string) => void;
    onChangeProxy: (v: string) => void;
    onChangeJujuNum: (v: string) => void;
    onChangeDelegatedStocks: (v: string) => void;
}

const NotarizationForm: React.FC<NotarizationFormProps> = ({
    principalName,
    nationality,
    proxyName,
    jujuNum,
    delegatedStocks,
    onChangePrincipal,
    onChangeNation,
    onChangeProxy,
    onChangeJujuNum,
    onChangeDelegatedStocks,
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
                <label className="form-label">위임자의 주주번호</label>
                <input className="form-input" value={jujuNum} onChange={(e) => onChangeJujuNum(e.target.value)} />
            </div>
            <div className="form-section">
                <label className="form-label">위임받은 주식 수</label>
                <input className="form-input" value={delegatedStocks} onChange={(e) => onChangeDelegatedStocks(e.target.value)} />
            </div>
        </>
    );
};

export default NotarizationForm;
