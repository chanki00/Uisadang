import React from 'react';

interface QuestionFormProps {
    questionTitle: string;
    questionContent: string;
    jujuNum: string;
    onChangeTitle: (v: string) => void;
    onChangeContent: (v: string) => void;
    onChangeJujuNum: (v: string) => void;
}

const QuestionForm: React.FC<QuestionFormProps> = ({
                                                       questionTitle,
                                                       questionContent,
                                                       jujuNum,
                                                       onChangeTitle,
                                                       onChangeContent,
                                                       onChangeJujuNum,
                                                   }) => {
    return (
        <>
            {/* 제목 + 주주번호 한 줄 */}
            <div className="form-section inline-fields">
                <div className="field field--wide">
                    <label className="form-label">질문 제목</label>
                    <input
                        className="form-input"
                        value={questionTitle}
                        onChange={(e) => onChangeTitle(e.target.value)}
                        placeholder="질문 제목을 입력하세요"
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

            {/* 내용은 아래에 세로 배치 */}
            <div className="form-section">
                <label className="form-label">질문 내용</label>
                <textarea
                    className="form-input"
                    value={questionContent}
                    onChange={(e) => onChangeContent(e.target.value)}
                    placeholder="질문 내용을 입력하세요"
                    rows={6}
                />
            </div>
        </>
    );
};

export default QuestionForm;
