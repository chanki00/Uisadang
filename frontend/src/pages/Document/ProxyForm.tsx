import React from 'react';

interface ProxyFormProps {
    authenticated: boolean;
    jujuNum: string;
    delegatedStocks: string;
    file: File | null;                 // ⬅ 추가: 파일 상태
    disabled?: boolean;                // ⬅ 추가: 제출 중 등 전체 비활성화
    onAuthenticate: () => void;
    onChangeJujuNum: (value: string) => void;
    onChangeDelegatedStocks: (value: string) => void;
    onChangeFile: (file: File | null) => void;   // ⬅ 추가: 파일 핸들러
}

const ProxyForm: React.FC<ProxyFormProps> = ({
                                                 authenticated,
                                                 jujuNum,
                                                 delegatedStocks,
                                                 file,
                                                 disabled = false,
                                                 onAuthenticate,
                                                 onChangeJujuNum,
                                                 onChangeDelegatedStocks,
                                                 onChangeFile,
                                             }) => {
    // 숫자만 유지하도록 보정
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
                    // 마우스 휠로 값 변동 방지 (number 대신 text + 보정 방식이라 필요 없음)
                    onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                />
                <small className="form-hint">숫자만 입력돼요.</small>
            </div>

            <div className="form-section">
                <label className="form-label">첨부파일</label>
                <input
                    type="file"
                    className="form-input"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => onChangeFile(e.target.files?.[0] ?? null)}
                    disabled={disabled}
                />
                {file && <small>선택됨: {file.name}</small>}
            </div>
        </>
    );
};

export default ProxyForm;
