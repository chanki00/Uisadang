import { useState } from "react";
import {
  createLocalAudioTrack,
  createLocalVideoTrack,    
} from 'livekit-client';
import { AdminDashboardProps } from "../../types/openvidutype";

function AdminDashboard({
  room,
  participantName,
  localTrack,
  setLocalTrack,
  speakingRequests,
  setSpeakingRequests,
  approvedSpeakers,
  setApprovedSpeakers,
  setRoom,
}: AdminDashboardProps) {
  const [isStreaming, setIsStreaming] = useState(false);

  async function startStreaming() {
    if (room) {
      const camTrack = await createLocalVideoTrack();
      const micTrack = await createLocalAudioTrack();
      await room.localParticipant.publishTrack(camTrack);
      await room.localParticipant.publishTrack(micTrack);
      setLocalTrack(camTrack);
      setIsStreaming(true);
      console.log("🎥 스트리밍 시작됨");
    }
  }

  function stopStreaming() {
    if (room) {
      for (const pub of room.localParticipant.videoTrackPublications.values()) {
        const track = pub.track;
        if (track) {
          room.localParticipant.unpublishTrack(track); // ✅ 이게 맞는 방식
          track.stop(); // ✅ 실제로 카메라 off
        }
      }
      setLocalTrack(undefined); // 화면에서 안 보이게
      setIsStreaming(false);
      console.log("🎥 스트리밍 종료됨");
    }
  }
  return (
    <div className="admin-room-layout">
      {/* 영상 / 스트리밍 버튼 / 안건 탭 */}
      {/* 발언 요청 관리 / 현재 발언자 / 주주 목록 */}
      {/* 참여율 / 정족수 / 실시간 정보 */}
      ...
    </div>
  );

}

export default AdminDashboard;