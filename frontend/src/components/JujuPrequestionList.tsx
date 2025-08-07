import React from 'react';
import { usePrequestionList } from '../hooks/usePrequestionList'; // ✅ 훅 import

interface Props {
    meetingId: number;
}

export default function JujuPrequestionList({ meetingId }: Props) {
    const { data: prequestions, isLoading, isError } = usePrequestionList(meetingId);

    if (isLoading) return <p>불러오는 중...</p>;
    if (isError) return <p>데이터를 불러오지 못했습니다.</p>;

    return (
        <table className="prequestion-table">
            <thead>
            <tr>
                <th>주주번호</th>
                <th>제목</th>
                <th>내용</th>
                <th>첨부파일</th>
            </tr>
            </thead>
            <tbody>
            {prequestions?.map((q) => (
                <tr key={q.id}>
                    <td>{q.jujuNum}</td>
                    <td>{q.questionTitle}</td>
                    <td>{q.questionContent}</td>
                    <td>
                        {q.filePath ? (
                            <a href={q.filePath} download={q.fileName}>
                                {q.fileName}
                            </a>
                        ) : (
                            '없음'
                        )}
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}