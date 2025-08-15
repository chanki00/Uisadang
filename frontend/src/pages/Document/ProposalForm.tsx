import React from 'react';

interface ProposalFormProps {
    proposalTitle: string;
    proposalSummary: string; // ← Swagger와 일치
    jujuNum: string;
    onChangeTitle: (v: string) => void;
    onChangeSummary: (v: string) => void;
    onChangeJujuNum: (v: string) => void;
}

const ProposalForm: React.FC<ProposalFormProps> = ({
                                                       proposalTitle,
                                                       proposalSummary,
                                                       jujuNum,
                                                       onChangeTitle,
                                                       onChangeSummary,
                                                       onChangeJujuNum,
                                                   }) => {
    return (
        <>
            {/* 제목 + 주주번호 한 줄 */}
            <div className="form-section inline-fields">
                <div className="field field--wide">
                    <label className="form-label">제안 제목</label>
                    <input
                        className="form-input"
                        value={proposalTitle}
                        onChange={(e) => onChangeTitle(e.target.value)}
                        placeholder="제안 제목을 입력하세요"
                    />
                </div>

                <div className="field field--narrow">
                    <label className="form-label">주주번호</label>
                    <input
                        className="form-input"
                        value={jujuNum}
                        onChange={(e) => onChangeJujuNum(e.target.value)}
                        placeholder="주주번호를 입력하세요"
                        inputMode="numeric"
                    />
                </div>
            </div>

            {/* 요약은 아래에 세로 배치 */}
            <div className="form-section">
                <label className="form-label">제안 요약</label>
                <textarea
                    className="form-input"
                    value={proposalSummary}
                    onChange={(e) => onChangeSummary(e.target.value)}
                    placeholder="제안 요약(요지)을 입력하세요"
                    rows={6}
                />
            </div>
        </>
    );
};

export default ProposalForm;
