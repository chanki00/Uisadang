import React from 'react';
import './SummaryCard.css';

interface SummaryCardProps {
    title: string;
    items: {label:string; value:string;}[];
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, items }) => {
  return (
    <div className="summary-card">
      <div className="summary-card-header">
        <span className="summary-card-title">{title}</span>
      </div>
      <div className="summary-card-body">
        {items.map((item, index) => (
          <div className="summary-card-item" key={index}>
            {/*우리가 db에서 받아야하는 데이터*/}
            <span className="label">{item.label}</span> 
            <span className="value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SummaryCard;