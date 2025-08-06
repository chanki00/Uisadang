import React from 'react';

interface QuestionFormProps {
    questionTitle: string;
    questionContent: string;
    jujuNum: string;
    onChangeTitle: (value: string) => void;
    onChangeContent: (value: string) => void;
    onChangeJujuNum: (value: string) => void;
}

const QuestionForm: React.FC<QuestionFormProps> = ({
    questionTitle,
    questionContent,
    jujuNum,
    onChangeTitle,
    onChangeContent,
    onChangeJujuNum
}) => {
    return (
        <>
            <div className="form-section">
                <label className="form-label">질의 제목</label>
                <input
                    className="form-input"
                    value={questionTitle}
                    onChange={(e) => onChangeTitle(e.target.value)}
                />
            </div>
            <div className="form-section">
                <label className="form-label">질의 내용</label>
                <textarea
                    className="form-textarea"
                    value={questionContent}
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

export default QuestionForm;
