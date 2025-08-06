import React from 'react';

interface ProposalFormProps {
    proposalTitle: string;
    proposalContent: string;
    jujuNum: string;
    onChangeTitle: (value: string) => void;
    onChangeContent: (value: string) => void;
    onChangeJujuNum: (value: string) => void;
}

const ProposalForm: React.FC<ProposalFormProps> = ({
    proposalTitle,
    proposalContent,
    jujuNum,
    onChangeTitle,
    onChangeContent,
    onChangeJujuNum
}) => {
    return (
        <>
            <div className="form-section">
                <label className="form-label">제안 제목</label>
                <input
                    className="form-input"
                    value={proposalTitle}
                    onChange={(e) => onChangeTitle(e.target.value)}
                />
            </div>
            <div className="form-section">
                <label className="form-label">제안 요지</label>
                <textarea
                    className="form-textarea"
                    value={proposalContent}
                    onChange={(e) => onChangeContent(e.target.value)}
                />
            </div>
            <div className="form-section">
                <label className="form-label">주주번호</label>
                <input
                    className="form-input"
                    value={jujuNum}
                    onChange={(e) => onChangeJujuNum(e.target.value)}
                    placeholder="주주번호를 입력하세요"
                />
            </div>
        </>
    );
};

export default ProposalForm;
