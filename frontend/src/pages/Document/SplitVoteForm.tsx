import React from 'react';
import AgendaItem from '../../types/AgendaItem';

interface SplitVoteFormProps {
  agendas: AgendaItem[];
  selectedAgendaIds: number[];
  toggleAgenda: (id: number) => void;
  stocks: string;
  onChangeStocks: (v: string) => void;
  jujuNum: string;
  onChangeJujuNum: (v: string) => void;
}

const SplitVoteForm: React.FC<SplitVoteFormProps> = ({
  agendas,
  selectedAgendaIds,
  toggleAgenda,
  stocks,
  onChangeStocks,
  jujuNum,
  onChangeJujuNum,
}) => {
  return (
    <>
      <div className="form-section">
        <label className="form-label">불통일 의결권 행사할 안건 선택 <small>선택 {selectedAgendaIds.length}건</small></label>

        {agendas.length === 0 && <div>등록된 안건이 없습니다.</div>}

        <div className="agenda-grid">
          {agendas.map((a) => {
            const checked = selectedAgendaIds.includes(a.id);
            return (
              <label key={a.id} className="agenda-item">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleAgenda(a.id)}
                />
                <span>{a.title}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">행사할 주식 수</label>
        <input
          className="form-input"
          type="number"
          min={1}
          step={1}
          onKeyDown={(e) => (['e','E','-','+'].includes(e.key) ? e.preventDefault() : null)}
          onWheel={(e) => (e.target as HTMLInputElement).blur()}
          value={stocks}
          onChange={(e) => onChangeStocks(e.target.value)}
          placeholder="숫자만 입력"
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

export default SplitVoteForm;
