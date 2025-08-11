import React from 'react';

interface ProxyFormProps {
    authenticated: boolean;
    jujuNum: string;
    delegatedStocks: string;
    disabled?: boolean;
    onAuthenticate: () => void;
    onChangeJujuNum: (value: string) => void;
    onChangeDelegatedStocks: (value: string) => void;
}

const ProxyForm: React.FC<ProxyFormProps> = ({
                                                 authenticated,
                                                 jujuNum,
                                                 delegatedStocks,
                                                 disabled = false,
                                                 onAuthenticate,
                                                 onChangeJujuNum,
                                                 onChangeDelegatedStocks,
                                             }) => {
    // 숫자만 유지
    const handleStocksChange = (v: string) => {
        const onlyDigits = v.replace(/[^\d]/g, '');
        onChangeDelegatedStocks(onlyDigits);
    };

    return (
        <>
            <div className="form-section">
                <button
                    type="button"
                    className="submit-button"
                    onClick={onAuthenticate}
                    disabled={authenticated || disabled}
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
                    placeholder="예: SH001"
                    disabled={disabled}
                />

                <label className="form-label">위임받은 주식 수</label>
                <input
                    className="form-input"
                    inputMode="numeric"
                    placeholder="예: 100"
                    value={delegatedStocks}
                    onChange={(e) => handleStocksChange(e.target.value)}
                    disabled={disabled}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                />
                <small className="form-hint">숫자만 입력돼요.</small>
            </div>
        </>
    );
};

export default ProxyForm;
