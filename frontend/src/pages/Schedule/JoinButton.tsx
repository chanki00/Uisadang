import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import axiosInstance from '../../hooks/axiosInstance';
import '../../styles/ScheduleDetailPage.css'

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

type JoinButtonProps = {
    meetingIdNum: number; // 상세 페이지에서 넘겨줄 값
};

function JoinButton({ meetingIdNum }: JoinButtonProps) {
  const navigate = useNavigate();

  const handleEnter = async () => {
    try {
      const { data } = await axiosInstance.post(`/v1/room/${meetingIdNum}/join`, {
        withCredentials: true,
      });

      // 새로고침 대비해서 sessionStorage에 저장
      sessionStorage.setItem("meeting.join", JSON.stringify({
        roomId: data.roomId,
        roomName: data.roomName,
        userId: data.userId,
        displayName: data.displayName,
        userType: data.userType,               
        livekitToken: data.livekitToken,               // 접속 토큰
        participantIdentity: data.participantIdentity,
      }));

      // 라우팅 (state도 함께 전달하면 최초 렌더가 쾌적)
      navigate(`/meeting/${meetingIdNum}`, { state: { join: data } });
    } catch (e) {
      console.error(e);
      alert("회의장 입장에 실패했습니다.");
    }
  };

  return <button className="join-btn" onClick={handleEnter}>회의장 입장</button>;
}

export default JoinButton;