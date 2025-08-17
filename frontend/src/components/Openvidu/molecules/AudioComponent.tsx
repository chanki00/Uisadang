import { LocalAudioTrack, RemoteAudioTrack } from "livekit-client";
import { useEffect, useRef } from "react";

interface AudioComponentProps {
  track: LocalAudioTrack | RemoteAudioTrack;
  participantIdentity: string;
  local?: boolean;
}

function AudioComponent({
  track,
  participantIdentity,
  local = false,
}: AudioComponentProps) {
  const audioElement = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = audioElement.current;
    if (!el) return;
    // 자동재생 안정화
    el.autoplay = true;
    el.muted = !!local; // 로컬 미리듣기는 뮤트, 원격은 false
    try {
      track.attach(el);
    } catch {}
    return () => {
      try {
        track.detach(el);
      } catch {}
    };
  }, [track, local]);

  // 화면에 굳이 보일 필요 없음
  return (
    <audio ref={audioElement} id={track.sid} style={{ display: "none" }} />
  );
}

export default AudioComponent;
