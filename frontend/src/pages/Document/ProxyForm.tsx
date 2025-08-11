import React from 'react';

interface ProxyFormProps {
    authenticated: boolean;
    jujuNum: string;
    delegatedStocks: string;
    disabled?: boolean;
    onAuthenticate: () => void;
    onChangeJujuNum: (value: string) => void;
    onChangeDelegatedStocks: (value: string) => void;

    // 선택: 상위에서 검증한 에러 메시지 내려줄 때 사용
    errors?: {
        jujuNum?: string;
        delegatedStocks?: string;
    };
}

const ProxyForm: React.FC<ProxyFormProps> = ({
                                                 authenticated,
                                                 jujuNum,
                                                 delegatedStocks,
                                                 disabled = false,
                                                 onAuthenticate,
                                                 onChangeJujuNum,
                                                 onChangeDelegatedStocks,
                                                 errors,
                                             }) => {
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
                    name="jujuNum"
                    value={jujuNum}
                    onChange={(e) => onChangeJujuNum(e.target.value)}
                    placeholder="예: SH001"
                    autoComplete="off"
                    maxLength={30}           // 필요 시 조정
                    required
                    disabled={disabled}
                    aria-invalid={!!errors?.jujuNum}
                />
                {errors?.jujuNum && <small className="form-error">{errors.jujuNum}</small>}

                <label className="form-label">위임받은 주식 수</label>
                <input
                    className="form-input"
                    name="delegatedStocks"
                    inputMode="numeric"
                    placeholder="예: 100"
                    value={delegatedStocks}
                    onChange={(e) => handleStocksChange(e.target.value)}
                    autoComplete="off"
                    pattern="\\d+"
                    required
                    disabled={disabled}
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                    aria-invalid={!!errors?.delegatedStocks}
                />

                {errors?.delegatedStocks && (
                    <small className="form-error">{errors.delegatedStocks}</small>
                )}
                <small className="form-hint">숫자만 입력돼요.</small>
            </div>
        </>
    );
};

export default ProxyForm;
