import { useCallback, useEffect, useState } from "react";
import RecordingList, { Recording } from "../molecules/RecordingList";

declare function httpRequest(
  method: string,
  url: string,
  body?: any
): Promise<[any, any]>;

export default function RecordingsPage() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const roomId = new URLSearchParams(window.location.search).get("roomId") || "";

  const listRecordings = useCallback(async () => {
    let url = "/recordings";
    if (roomId) url += `?roomId=${encodeURIComponent(roomId)}`;

    const [error, body] = await httpRequest("GET", url);
    if (error) {
      console.error(error);
      setRecordings([]);
      return;
    }
    setRecordings((body?.recordings as Recording[]) ?? []);
  }, [roomId]);

  useEffect(() => {
    listRecordings();
  }, [listRecordings]);

  const handlePlay = (name: string) => {
    // 네가 쓰는 재생 함수가 따로 있으면 여기서 호출하면 됨.
    // 예: displayRecording(name)
    // 또는, 재생 페이지로 라우팅/모달 열기 등
    (window as any).displayRecording
      ? (window as any).displayRecording(name)
      : console.log("play:", name);
  };

  const handleDelete = async (name: string) => {
    const confirmDelete = window.confirm(`${name} 녹화를 삭제할까요?`);
    if (!confirmDelete) return;

    const [error] = await httpRequest(
      "DELETE",
      `/recordings/${encodeURIComponent(name)}`
    );
    if (error) {
      console.error(error);
      alert("삭제 중 오류가 발생했습니다.");
      return;
    }
    // 목록 갱신
    listRecordings();
  };

  return (
    <RecordingList
      recordings={recordings}
    //   onPlay={handlePlay}
    //   onDelete={handleDelete}
    />
  );
}
