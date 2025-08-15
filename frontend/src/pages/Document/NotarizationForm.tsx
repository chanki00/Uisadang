import React from 'react';

interface NotarizationFormProps {
    authenticated: boolean;
    onAuthenticate: () => void;
    nationality: string;
    jujuNum: string;
    delegatedStocks: string;
    onChangeNation: (v: string) => void;
    onChangeJujuNum: (v: string) => void;
    onChangeDelegatedStocks: (v: string) => void;
}

const NotarizationForm: React.FC<NotarizationFormProps> = ({
                                                               authenticated,
                                                               nationality,
                                                               jujuNum,
                                                               onAuthenticate,
                                                               delegatedStocks,
                                                               onChangeNation,
                                                               onChangeJujuNum,
                                                               onChangeDelegatedStocks,
                                                           }) => {
    return (
        <>
            <div className="form-section">
                <button type="button" className="submit-button" onClick={onAuthenticate}>
                    {authenticated ? 'PASS 인증 완료' : 'PASS 인증하기'}
                </button>
            </div>

            {/* ▼ 세 필드를 한 줄에 */}
            <div className="form-section inline-fields inline-3">
                <div className="field">
                    <label className="form-label">국적 (nationality)</label>
                    <input
                        className="form-input"
                        value={nationality}
                        onChange={(e) => onChangeNation(e.target.value)}
                        placeholder="예: KOR, USA, JPN ..."
                    />
                </div>

                <div className="field">
                    <label className="form-label">위임자의 주주번호</label>
                    <input
                        className="form-input"
                        value={jujuNum}
                        onChange={(e) => onChangeJujuNum(e.target.value)}
                        placeholder="주주번호를 입력하세요"
                        inputMode="numeric"
                    />
                </div>

                <div className="field">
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

export default NotarizationForm;
