import { useEffect, useState } from "react";


interface Request {
  id: string;             // 주주 식별자 또는 요청 ID
  name: string;           // 주주 이름
  requestedAt: string;    // 요청 시각
}

const AdminApprovalPanel = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [approvedId, setApprovedId] = useState<string | null>(null);
  const [timer, setTimer] = useState<number>(60); // 60초 발언 제한
  const [intervalId, setIntervalId] = useState<number | null>(null);

  // 서버로부터 주기적으로 요청 리스트 불러오기 (예: 5초마다)
  useEffect(() => {
    const fetchRequests = async () => {
      const res = await fetch("/api/speech-requests"); // 발언 요청 API
      const data = await res.json();
      setRequests(data);
    };

    fetchRequests();
    const interval = setInterval(fetchRequests, 5000);
    return () => clearInterval(interval);
  }, []);

  // 승인 → 서버에 토큰 발급 요청 및 타이머 시작
  const approveRequest = async (id: string) => {
    const res = await fetch("/api/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }), // 주주 ID
    });

    if (res.ok) {
      setApprovedId(id);
      setTimer(60);

      const newInterval = window.setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            stopSpeaking(); // 자동 종료
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      setIntervalId(newInterval);
    } else {
      console.error("승인 실패");
    }
  };

  // 수동 또는 자동 발언 종료 처리
  const stopSpeaking = async () => {
    if (intervalId) clearInterval(intervalId);

    await fetch("/api/stop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: approvedId }),
    });

    setApprovedId(null);
    setTimer(60);
  };

  return (
    <div>
      <h2>발언 요청 승인</h2>
      {approvedId ? (
        <div>
          <p>🔊 발언 중: {approvedId}</p>
          <p>⏱ 남은 시간: {timer}초</p>
          <button onClick={stopSpeaking}>발언 종료</button>
        </div>
      ) : (
        <ul>
          {requests.map((req) => (
            <li key={req.id}>
              {req.name} (요청 시각: {req.requestedAt})
              <button onClick={() => approveRequest(req.id)}>승인</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminApprovalPanel;
