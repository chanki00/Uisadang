import React from 'react';

interface ProxyFormProps {
    authenticated: boolean;
    delegatedStocks: string;
    jujuNum: string;
    onAuthenticate: () => void;
    onChangeDelegatedStocks: (v: string) => void;
    onChangeJujuNum: (v: string) => void;
}

const ProxyForm: React.FC<ProxyFormProps> = ({
                                                 authenticated,
                                                 delegatedStocks,
                                                 jujuNum,
                                                 onAuthenticate,
                                                 onChangeDelegatedStocks,
                                                 onChangeJujuNum,
                                             }) => {
    return (
        <>
            {/* PASS 인증 버튼 */}
            <div className="form-section">
                <button type="button" className="submit-button" onClick={onAuthenticate}>
                    {authenticated ? 'PASS 인증 완료' : 'PASS 인증하기'}
                </button>
            </div>

            {/* 주주번호 + 위임받은 주식 수 한 줄 */}
            <div className="inline-fields proxy-fields">
                <div className="field field--narrow">
                    <label className="form-label">주주 번호</label>
                    <input
                        className="form-input"
                        value={jujuNum}
                        onChange={(e) => onChangeJujuNum(e.target.value)}
                        placeholder="주주번호를 입력하세요"
                        inputMode="numeric"
                    />
                </div>

                <div className="field field--wide">
                    <label className="form-label">위임받은 주식 수</label>
                    <input
                        className="form-input"
                        value={delegatedStocks}
                        onChange={(e) => onChangeDelegatedStocks(e.target.value)}
                        placeholder="숫자만 입력하세요"
                        inputMode="numeric"
                    />
                </div>
            </div>
        </>
    );
};

export default ProxyForm;
