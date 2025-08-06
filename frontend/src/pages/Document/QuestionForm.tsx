import React from 'react';

interface QuestionFormProps {
    questionTitle: string;
    questionContent: string;
    onChangeTitle: (value: string) => void;
    onChangeContent: (value: string) => void;
}

const QuestionForm: React.FC<QuestionFormProps> = ({ questionTitle, questionContent, onChangeTitle, onChangeContent }) => {
    return (
        <>
            <div className="form-section">
                <label className="form-label">질문 제목</label>
                <input
                    className="form-input"
                    value={questionTitle}
                    onChange={(e) => onChangeTitle(e.target.value)}
                />
            </div>
            <div className="form-section">
                <label className="form-label">질문 내용</label>
                <textarea
                    className="form-textarea"
                    value={questionContent}
                    onChange={(e) => onChangeContent(e.target.value)}
                />
            </div>
        </>
    );
};

export default QuestionForm;
