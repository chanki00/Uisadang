import React from 'react';

type Filter = 'company' | 'date';

interface Props {
  filter: Filter;
  onChange: (next: Filter) => void;
}

const ScheduleFilter: React.FC<Props> = ({ filter, onChange }) => {
  return (
    <div className="w-full flex justify-end mb-6 gap-2">
      <select
        className="border rounded-md px-3 py-2"
        value={filter}
        onChange={(e) => onChange(e.target.value as Filter)}
      >
        <option value="company">회사명</option>
        <option value="date">일시</option>
      </select>
    </div>
  );
};

export default ScheduleFilter;
