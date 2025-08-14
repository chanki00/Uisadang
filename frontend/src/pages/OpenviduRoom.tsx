// src/pages/OpenviduRoom.tsx
import { useState, useEffect, useMemo } from "react";
import { useParams, useLocation, Navigate, useNavigate } from "react-router-dom";
import {
  LocalVideoTrack,
  RemoteVideoTrack,
  RemoteTrackPublication,
  Room,
  RoomEvent,
} from "livekit-client";
import AdminDashboard from "../components/Openvidu/organisms/AdminDashboard";
import ConferenceRoom from "../components/Openvidu/organisms/ConferenceRoom";
import axiosInstance from "../hooks/axiosInstance";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;
const BYPASS = import.meta.env.VITE_AUTH_BYPASS === "true";

// .env에 VITE_LIVEKIT_URL이 있으면 우선 사용
const LIVEKIT_URL: string =
  (import.meta as any).env?.VITE_LIVEKIT_URL || "wss://i13b109.p.ssafy.io/openvidu/";

type JoinPayload = {
  roomId: number;
  roomName: string;
  userId: number;
  displayName: string;
  userType: "ADMIN" | "USER" | string;
  livekitToken: string;
  participantIdentity: string;
};

function OpenViduRoom() {
  // ===== URL/라우팅 =====
  const params = useParams<Record<string, string | undefined>>();
  const urlRoomId = params.roomId ?? params.meetingId ?? params.meetingIdNum;
  const location = useLocation() as { state?: { join?: JoinPayload } };
  const navigate = useNavigate();

  // ===== 초기 join 정보 복구 =====
  const initialSaved = useMemo(() => {
    if (location.state?.join) return location.state.join;
    const raw = sessionStorage.getItem("meeting.join");
    return raw ? (JSON.parse(raw) as JoinPayload) : undefined;
  }, [location.state]);

  // ===== 모든 훅은 조건부 return 이전에 선언해야 함! =====
  // join 상태
  const [savedState, setSavedState] = useState<JoinPayload | undefined>(initialSaved);
  const [loading, setLoading] = useState(!initialSaved);

  // 라이브킷/화면 상태
  const [room, setRoom] = useState<Room>();
  const [localTrack, setLocalTrack] = useState<LocalVideoTrack>();
  const [remoteAdminTrack, setRemoteAdminTrack] = useState<RemoteVideoTrack>();
  const [remoteTracks, setRemoteTracks] = useState<
    { trackPublication: RemoteTrackPublication; participantIdentity: string }[]
  >([]);
  const [speakingRequests, setSpeakingRequests] = useState<string[]>([]);
  const [approvedSpeakers, setApprovedSpeakers] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [agendaData, setAgendaData] = useState([
    {
      id: 1,
      title: "제1호 안건: 2024년 재무제표 승인",
      description: "2024년 사업연도 재무제표를 승인하는 안건입니다.",
      status: "대기중" as "대기중" | "진행중" | "완료",
      voteType: "보통결의" as "보통결의" | "특별결의",
    },
    {
      id: 2,
      title: "제2호 안건: 이사 선임",
      description: "신규 이사 3명을 선임하는 안건입니다.",
      status: "대기중" as "대기중" | "진행중" | "완료",
      voteType: "보통결의" as "보통결의" | "특별결의",
    },
    {
      id: 3,
      title: "제3호 안건: 정관 변경",
      description: "회사의 정관 일부를 개정하는 안건입니다.",
      status: "대기중" as "대기중" | "진행중" | "완료",
      voteType: "특별결의" as "보통결의" | "특별결의",
    },
  ]);

  // ===== 자동 join (BYPASS 지원) =====
  useEffect(() => {
    let cancelled = false;
    if (!urlRoomId) return;

    // BYPASS: 가짜 join 정보로 즉시 통과 (미디어 연결은 다음 useEffect에서 스킵)
    if (BYPASS) {
      const mock: JoinPayload = {
        roomId: Number(urlRoomId),
        roomName: `DEV-ROOM-${urlRoomId}`,
        userId: 99999,
        displayName: "dev-user",
        userType: "ADMIN", // 필요시 "USER"로 변경하며 테스트 가능
        livekitToken: "",
        participantIdentity: "dev-admin",
      };
      sessionStorage.setItem("meeting.join", JSON.stringify(mock));
      if (!cancelled) {
        setSavedState(mock);
        setLoading(false);
      }
      return () => {
        cancelled = true;
      };
    }

    // 운영: 이미 일치하는 join 정보가 있으면 스킵
    if (savedState && String(savedState.roomId) === String(urlRoomId)) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.post(`/v1/room/${urlRoomId}/join`);
        if (cancelled) return;
        sessionStorage.setItem("meeting.join", JSON.stringify(data));
        setSavedState(data as JoinPayload);
      } catch (err: any) {
        if (cancelled) return;
        const status = err?.response?.status;
        if (status === 401) {
          const redirect = encodeURIComponent(`/meeting/room/${urlRoomId}`);
          navigate(`/login?redirect=${redirect}`, { replace: true });
          return;
        }
        if (status === 403) {
          const redirect = encodeURIComponent(`/meeting/room/${urlRoomId}`);
          navigate(`/verifyIdentity?meetingId=${urlRoomId}&redirect=${redirect}`, { replace: true });
          return;
        }
        alert("회의장 입장에 실패했습니다.");
        navigate(`/schedule/detail/${urlRoomId}`, { replace: true });
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [savedState, urlRoomId, navigate]);

  // ===== LiveKit 연결 =====
  useEffect(() => {
    // BYPASS: 실제 미디어 연결 없이 빈 Room만 생성해 UI 구동
    if (BYPASS) {
      const r = new Room();
      setRoom(r);
      return () => {
        r.disconnect();
      };
    }

    if (!savedState) return;

    const r = new Room();
    setRoom(r);

    const onTrackSubscribed = (
      track: any,
      publication: RemoteTrackPublication,
      participant: any
    ) => {
      setRemoteTracks((prev) =>
        prev.some((t) => t.trackPublication.trackSid === publication.trackSid)
          ? prev
          : [
              ...prev,
              {
                trackPublication: publication,
                participantIdentity: participant.identity,
              },
            ]
      );
      if (track?.kind === "video" && savedState.userType === "USER") {
        setRemoteAdminTrack(track as RemoteVideoTrack);
      }
    };

    const onTrackUnsubscribed = (
      _track: any,
      publication: RemoteTrackPublication
    ) => {
      setRemoteTracks((prev) =>
        prev.filter((t) => t.trackPublication.trackSid !== publication.trackSid)
      );
      if (_track?.kind === "video" && savedState.userType === "USER") {
        setRemoteAdminTrack(undefined);
      }
    };

    (async () => {
      try {
        r.on(RoomEvent.TrackSubscribed, onTrackSubscribed);
        r.on(RoomEvent.TrackUnsubscribed, onTrackUnsubscribed);
        r.on(RoomEvent.RecordingStatusChanged, setIsRecording);

        await r.connect(LIVEKIT_URL, savedState.livekitToken);

        // 초기 스캔: 이미 구독된 관리자 트랙 찾아 연결
        r.remoteParticipants.forEach((p) => {
          p.trackPublications.forEach((pub: RemoteTrackPublication) => {
            const tr = pub.track;
            if (pub?.kind === "video" && savedState.userType === "USER") {
              setRemoteAdminTrack(tr as RemoteVideoTrack);
            }
          });
        });
      } catch (e) {
        alert("회의장 접속에 실패했습니다. 다시 시도해 주세요.");
        console.error(e);
      }
    })();

    return () => {
      r.off(RoomEvent.TrackSubscribed, onTrackSubscribed);
      r.off(RoomEvent.TrackUnsubscribed, onTrackUnsubscribed);
      r.off(RoomEvent.RecordingStatusChanged, setIsRecording);
      r.disconnect();
    };
  }, [savedState?.livekitToken, savedState?.userType]);

  // ===== 파생 값 =====
  const role: "관리자" | "참가자" =
    savedState?.userType === "ADMIN" ? "관리자" : "참가자";
  const participantName = savedState?.displayName ?? "";
  const roomName = savedState?.roomName ?? "";
  const roomId = savedState?.roomId ?? 0;
  const userId = savedState?.userId ?? 0;

  // ===== 가드/로딩 (모든 훅 선언 이후에만 return) =====
  if (loading) return <div>입장 중…</div>;

  if (!savedState || String(savedState.roomId) !== String(urlRoomId)) {
    return <Navigate to={`/schedule/detail/${urlRoomId ?? ""}`} replace />;
  }

  // ===== 역할 분기 렌더 =====
  return role === "관리자" ? (
    <AdminDashboard
      room={room!}
      participantName={participantName}
      localTrack={localTrack}
      setLocalTrack={setLocalTrack}
      speakingRequests={speakingRequests}
      setSpeakingRequests={setSpeakingRequests}
      approvedSpeakers={approvedSpeakers}
      setApprovedSpeakers={setApprovedSpeakers}
      remoteTracks={remoteTracks}
      setRoom={setRoom}
      agendaData={agendaData}
      setAgendaData={setAgendaData}
      isRecording={isRecording}
      setIsRecording={setIsRecording}
      roomId={roomId}
    />
  ) : (
    <ConferenceRoom
      room={room!}
      participantName={participantName}
      remoteAdminTrack={remoteAdminTrack}
      speakingRequests={speakingRequests}
      setSpeakingRequests={setSpeakingRequests}
      approvedSpeakers={approvedSpeakers}
      setApprovedSpeakers={setApprovedSpeakers}
      setRoom={setRoom}
      agendaData={agendaData}
      setAgendaData={setAgendaData}
      roomId={roomId}
      userId={userId}
    />
  );
}

export default OpenViduRoom;
