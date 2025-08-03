import {
  LocalVideoTrack,
  RemoteVideoTrack,
  Room,
  RemoteTrackPublication
} from "livekit-client";

export interface AdminDashboardProps {
  room: Room;
  participantName: string;
  localTrack?: LocalVideoTrack;
  setLocalTrack: (track?: LocalVideoTrack) => void;
  speakingRequests: string[];
  setSpeakingRequests: (list: string[]) => void;
  approvedSpeakers: string[];
  setApprovedSpeakers: (list: string[]) => void;
  setRoom: (room?: Room) => void;
  remoteTracks?: any[];
}

export interface ConferenceRoomProps {
  room: Room;
  participantName: string;
  remoteAdminTrack?: RemoteVideoTrack;
  speakingRequests: string[];
  setSpeakingRequests: React.Dispatch<React.SetStateAction<string[]>>;
  approvedSpeakers: string[];
  setApprovedSpeakers: (list: string[]) => void;
  setRoom: (room?: Room) => void;
}
