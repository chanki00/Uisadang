import React from 'react';

interface NotarizationFormProps {
  nationality: string;
  jujuNum: string;
  delegatedStocks: string;
  onChangeNation: (v: string) => void;
  onChangeJujuNum: (v: string) => void;
  onChangeDelegatedStocks: (v: string) => void;
}

const NotarizationForm: React.FC<NotarizationFormProps> = ({
  nationality,
  jujuNum,
  delegatedStocks,
  onChangeNation,
  onChangeJujuNum,
  onChangeDelegatedStocks,
}) => {
  return (
    <>
      <div className="form-section">
        <label className="form-label">국적 (nationality)</label>
        <input
          className="form-input"
          value={nationality}
          onChange={(e) => onChangeNation(e.target.value)}
          placeholder="예: KOR, USA, JPN ..."
        />
      </div>

      <div className="form-section">
        <label className="form-label">위임자의 주주번호</label>
        <input
          className="form-input"
          value={jujuNum}
          onChange={(e) => onChangeJujuNum(e.target.value)}
        />
      </div>

      <div className="form-section">
        <label className="form-label">위임받은 주식 수</label>
        <input
          className="form-input"
          value={delegatedStocks}
          onChange={(e) => onChangeDelegatedStocks(e.target.value)}
          placeholder="숫자만 입력"
        />
      </div>
    </>
  );
};

export default NotarizationForm;
