// src/pages/Schedule/JoinButton.tsx
import { useNavigate } from "react-router-dom";
import axiosInstance from '../../hooks/axiosInstance';
import '../../styles/ScheduleDetailPage.css'

type JoinButtonProps = {
  meetingIdNum: number;
};

function JoinButton({ meetingIdNum }: JoinButtonProps) {
  const navigate = useNavigate();

  const handleEnter = async () => {
    try {
      const { data } = await axiosInstance.post(`/v1/room/${meetingIdNum}/join`);
      sessionStorage.setItem("meeting.join", JSON.stringify({
        userType: data.userType,
        displayName: data.displayName,
        roomName: data.roomName,
        roomId: data.roomId,
        livekitToken: data.livekitToken,
        participantIdentity: data.participantIdentity,
        jwt: data.jwt,
        userId: data.userId,
      }));
      // ✅ 라우트에 맞춰 수정
      navigate(`/meeting/room/${meetingIdNum}`, { state: { join: data } });
    } catch (e) {
      console.error(e);
      alert("회의장 입장에 실패했습니다.");
    }
  };

  return <button className="join-btn" onClick={handleEnter}>회의장 입장</button>;
}

export default JoinButton;
