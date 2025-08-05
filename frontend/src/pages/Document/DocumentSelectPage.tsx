import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const DOCUMENT_TYPES = [
    { type: 'proxy', label: '위임장 제출' },
    { type: 'split_vote', label: '불통일 의결권 행사서 제출' },
    { type: 'proposal', label: '주주제안서 제출' },
    { type: 'question', label: '사전질의서 제출' },
    { type: 'notarization', label: '공증위임장 제출' },
];

const DocumentSelectPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams(); // 총회 ID

    return (
        <div style={{ padding: '2rem' }}>
            <h2>제출할 서류를 선택하세요</h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
                {DOCUMENT_TYPES.map(doc => (
                    <li key={doc.type} style={{ margin: '1rem 0' }}>
                        <button
                            style={{
                                padding: '1rem 2rem',
                                fontSize: '1rem',
                                width: '100%',
                                backgroundColor: '#003366',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                            onClick={() => navigate(`/documents/upload/${doc.type}/${id}`)}
                        >
                            {doc.label}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default DocumentSelectPage;
