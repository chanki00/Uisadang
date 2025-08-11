import React from 'react';

interface ProxyFormProps {
    authenticated: boolean;
    jujuNum: string;
    delegatedStocks: string;
    onAuthenticate: () => void;
    onChangeJujuNum: (value: string) => void;
    onChangeDelegatedStocks: (value: string) => void;
}

const ProxyForm: React.FC<ProxyFormProps> = ({
                                                 authenticated,
                                                 jujuNum,
                                                 delegatedStocks,
                                                 onAuthenticate,
                                                 onChangeJujuNum,
                                                 onChangeDelegatedStocks
                                             }) => {
    return (
        <>
            <div className="form-section">
                <button
                    type="button"
                    className="submit-button"
                    onClick={onAuthenticate}
                    disabled={authenticated}
                >
                    {authenticated ? 'PASS 인증 완료' : 'PASS 인증하기'}
                </button>
            </div>

            <div className="form-section">
                <label className="form-label">위임자의 주주번호</label>
                <input
                    className="form-input"
                    value={jujuNum}
                    onChange={(e) => onChangeJujuNum(e.target.value)}
                    placeholder="주주번호를 입력하세요"
                />

                <label className="form-label">위임받은 주식 수</label>
                <input
                    className="form-input"
                    value={delegatedStocks}
                    onChange={(e) => onChangeDelegatedStocks(e.target.value)}
                    placeholder="예: 100"
                />
            </div>
        </>
    );
};

export default ProxyForm;