// components/AgendaItem.tsx
import React from 'react';
import { Agenda } from '../types/AgendaItem';
import './AgendaItem.css';

interface AgendaItemProps {
    agenda: Agenda;
    index: number;
}

const AgendaItem: React.FC<AgendaItemProps> = ({ agenda, index }) => {
    return (
        <div className="agenda-item">
            <div className="agenda-number">{index + 1}</div>
            <div className="agenda-content">
                <div className="agenda-title">{agenda.title}</div>
                <div className="agenda-description">{agenda.description}</div>
                <div className="agenda-meta">
                    <span>{agenda.type}</span>
                    <span>{agenda.issuedStocks.toLocaleString()}주</span>
                </div>
            </div>
        </div>
    );
};

export default AgendaItem;
