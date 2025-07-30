// components/ShareholderSpeechRequest.tsx

import { useEffect, useRef, useState } from 'react';
import {
  Room,
  createLocalAudioTrack,
  LocalAudioTrack,
} from 'livekit-client';

let APPLICATION_SERVER_URL = '';
let LIVEKIT_URL = '';
configureUrls();

function configureUrls() {
  if (!APPLICATION_SERVER_URL) {
    APPLICATION_SERVER_URL =
      window.location.hostname === 'localhost'
        ? 'http://localhost:6080/'
        : `https://${window.location.hostname}:6443/`;
  }

  if (!LIVEKIT_URL) {
    LIVEKIT_URL =
      window.location.hostname === 'localhost'
        ? 'ws://localhost:7880/'
        : `wss://${window.location.hostname}:7443/`;
  }
}

const ShareholderSpeechRequest = ({ userId }: { userId: string }) => {
  const [requesting, setRequesting] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const roomRef = useRef<Room | null>(null);

  // 발언 요청
  const requestSpeech = async () => {
    try {
      const res = await fetch(`${APPLICATION_SERVER_URL}request-speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      if (!res.ok) {
        throw new Error('발언 요청 실패');
      }

      setRequesting(true);
    } catch (err) {
      console.error(err);
    }
  };

  // 승인 시 토큰 수신 → 입장
  useEffect(() => {
    const eventSource = new EventSource(`${APPLICATION_SERVER_URL}speech-events?userId=${userId}`);

    eventSource.onmessage = async (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'APPROVED' && data.token) {
        try {
          const room = new Room();
          await room.connect(LIVEKIT_URL, data.token);

          const audioTrack: LocalAudioTrack = await createLocalAudioTrack();
          await room.localParticipant.publishTrack(audioTrack);

          roomRef.current = room;
          setSpeaking(true);
          setRequesting(false);

          console.log('발언 시작됨');
        } catch (err) {
          console.error('발언 연결 실패:', err);
        }
      }

      if (data.type === 'ENDED') {
        stopSpeaking();
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  // 발언 종료
  const stopSpeaking = () => {
    if (roomRef.current) {
      roomRef.current.disconnect();
      roomRef.current = null;
      setSpeaking(false);
      console.log('발언 종료됨');
    }
  };

  return (
    <div>
      {!requesting && !speaking && (
        <button onClick={requestSpeech}>발언 요청</button>
      )}
      {requesting && <p>발언 승인 대기 중...</p>}
      {speaking && <p>현재 발언 중입니다</p>}
    </div>
  );
};

export default ShareholderSpeechRequest;
