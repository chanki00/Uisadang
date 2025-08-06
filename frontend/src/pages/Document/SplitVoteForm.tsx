import React from 'react';

interface SplitVoteFormProps {
    agenda: string[];
    jujuNum: string;
    toggleAgendaSelection: (value: string) => void;
    onChangeJujuNum: (value: string) => void;
}

const SplitVoteForm: React.FC<SplitVoteFormProps> = ({ agenda, jujuNum, toggleAgendaSelection, onChangeJujuNum }) => {
    return (
        <div className="form-section">
            <label className="form-label">불통일 의결권 행사할 안건 선택</label>
            <div>
                {['안건1 - 재무제표 승인', '안건2 - 사내이사 선임', '안건3 - 감사 선임'].map((label, i) => {
                    const value = `agenda${i + 1}`;
                    return (
                        <label key={value} style={{ display: 'block', marginBottom: '0.5rem' }}>
                            <input
                                type="checkbox"
                                value={value}
                                checked={agenda.includes(value)}
                                onChange={() => toggleAgendaSelection(value)}
                            />{' '}{label}
                        </label>
                    );
                })}
            </div>

            <div className="form-section" style={{ marginTop: '1rem' }}>
                <label className="form-label">주주번호</label>
                <input
                    className="form-input"
                    value={jujuNum}
                    onChange={(e) => onChangeJujuNum(e.target.value)}
                    placeholder="주주번호를 입력하세요"
                />
            </div>
        </div>
    );
};

export default SplitVoteForm;
