import { useEffect, useState } from "react";

type PollEvent =
  | { type: "start"; agendaId: number; at: number }
  | { type: "update"; agendaId: number; result: any; at: number }
  | { type: "end"; agendaId: number; at: number };

export function usePollSSE(meetingId: number, baseUrl: string) {
  const [events, setEvents] = useState<PollEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!meetingId) return;

    const url = `${baseUrl}/v1/poll/stream/${meetingId}`;
    const es = new EventSource(url, { withCredentials: true });

    es.addEventListener("open", () => {
      console.log("SSE 연결 성공");
      setConnected(true);
    });

    es.addEventListener("error", (e) => {
      console.error("SSE 에러:", e);
      setConnected(false);
    });

    es.addEventListener("start", (e) => {
      const data = JSON.parse(e.data);
      setEvents((prev) => [...prev, { type: "start", ...data }]);
    });

    es.addEventListener("update", (e) => {
      const data = JSON.parse(e.data);
      setEvents((prev) => [...prev, { type: "update", ...data }]);
    });

    es.addEventListener("end", (e) => {
      const data = JSON.parse(e.data);
      setEvents((prev) => [...prev, { type: "end", ...data }]);
    });

    return () => {
      es.close();
    };
  }, [meetingId, baseUrl]);

  return { events, connected };
}
