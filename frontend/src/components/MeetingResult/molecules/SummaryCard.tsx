// components/MeetingResult/molecules/SummaryCard.tsx
import React from "react";

type Item = { label: string; value: React.ReactNode };

export default function SummaryCard({
                                        title,
                                        items,
                                    }: {
    title: string;
    items: Item[];
}) {
    return (
        <section className="card card--summary">
            <div className="card-header">
                <div className="card-title">{title}</div>
            </div>

            {/* 표 형식 */}
            <table className="summary-table">
                <tbody>
                {items.map((it) => (
                    <tr key={String(it.label)}>
                        <th scope="row">{it.label}</th>
                        <td>{it.value}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </section>
    );
}
