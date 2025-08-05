// components/AgendaList.tsx
import React from 'react';
import { Agenda } from '../types/AgendaItem';
import AgendaItem from './AgendaItem';
import './AgendaList.css';

interface AgendaListProps {
    items: Agenda[];
}

const AgendaList: React.FC<AgendaListProps> = ({ items }) => {
    return (
        <section className="agenda-list">
            <h3 className="agenda-title">주총 안건</h3>
            {items.map((agenda, index) => (
                <AgendaItem key={agenda.id} agenda={agenda} index={index} />
            ))}
        </section>
    );
};
export default AgendaList;
