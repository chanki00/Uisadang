// src/pages/Schedule/JoinButton.tsx
import {useNavigate} from "react-router-dom";
import axiosInstance from "../../hooks/axiosInstance";
import "../../styles/ScheduleDetailPage.css";

const BYPASS = import.meta.env.VITE_AUTH_BYPASS === "true";

type JoinButtonProps = {
    meetingIdNum: number;
};

function JoinButton({meetingIdNum}: JoinButtonProps) {
    const navigate = useNavigate();

    const handleEnter = async () => {
        try {
            // ✅ 로컬 개발 우회: API 호출 없이 바로 입장
            if (BYPASS) {
                const mock = {
                    userType: "ADMIN", // 필요시 "USER"로 바꿔 테스트 가능
                    displayName: "dev-user",
                    roomName: `DEV-ROOM-${meetingIdNum}`,
                    roomId: meetingIdNum,
                    livekitToken: "", // BYPASS에서는 OpenviduRoom이 미디어 연결 스킵
                    participantIdentity: "dev-admin",
                    userId: 99999,
                };
                sessionStorage.setItem("meeting.join", JSON.stringify(mock));
                navigate(`/meeting/room/${meetingIdNum}`, {state: {join: mock}});
                return;
            }

            // 운영 모드: 정상 플로우
            const {data} = await axiosInstance.post(`/v1/room/${meetingIdNum}/join`);
            sessionStorage.setItem(
                "meeting.join",
                JSON.stringify({
                    userType: data.userType,
                    displayName: data.displayName,
                    roomName: data.roomName,
                    roomId: data.roomId,
                    livekitToken: data.livekitToken,
                    participantIdentity: data.participantIdentity,
                    jwt: data.jwt,
                    userId: data.userId,
                })
            );
            navigate(`/meeting/room/${meetingIdNum}`, {state: {join: data}});
        } catch (e: any) {
            const status = e?.response?.status;
            // 상태별로 안내 및 리다이렉트
            if (status === 401) {
                const redirect = encodeURIComponent(`/meeting/room/${meetingIdNum}`);
                navigate(`/login?redirect=${redirect}`, {replace: true});
                return;
            }
            if (status === 403) {
                const redirect = encodeURIComponent(`/meeting/room/${meetingIdNum}`);
                navigate(
                    `/verifyIdentity?meetingId=${meetingIdNum}&redirect=${redirect}`,
                    {replace: true}
                );
                return;
            }
            console.error(e);
            alert("회의장 입장에 실패했습니다.");
        }
    };

    return (
        <button className="join-btn" onClick={handleEnter}>
            회의장 입장
        </button>
    );
}

export default JoinButton;
