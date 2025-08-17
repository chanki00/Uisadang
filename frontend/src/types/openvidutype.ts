import type { Dispatch, SetStateAction } from "react";

export type Setter<T> = Dispatch<SetStateAction<T>>;

import {
  LocalVideoTrack,
  RemoteVideoTrack,
  RemoteAudioTrack,
  Room,
  RemoteTrackPublication,
} from "livekit-client";

export interface AgendaItem {
  id: number;
  title: string;
  description: string;
  status: "대기중" | "진행중" | "완료";
  voteType: "보통결의" | "특별결의";
}

export interface AdminDashboardProps {
  room: Room;
  participantName: string;
  localTrack?: LocalVideoTrack;
  setLocalTrack: (track?: LocalVideoTrack) => void;
  speakingRequests: string[];
  setSpeakingRequests: Setter<string[]>;
  approvedSpeakers: string[];
  setApprovedSpeakers: Setter<string[]>;
  setRoom: (room?: Room) => void;
  remoteTracks?: any[];
  agendaData: AgendaItem[];
  setAgendaData: React.Dispatch<React.SetStateAction<AgendaItem[]>>;
  isRecording: boolean;
  setIsRecording: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface ConferenceRoomProps {
  room: Room;
  participantName: string;
  remoteAdminTrack?: RemoteVideoTrack;
  adminAudioTrack?: RemoteAudioTrack;
  speakingRequests: string[];
  setSpeakingRequests: Setter<string[]>;
  approvedSpeakers: string[];
  setApprovedSpeakers: Setter<string[]>;
  setRoom: (room?: Room) => void;
  agendaData: AgendaItem[];
  setAgendaData: React.Dispatch<React.SetStateAction<AgendaItem[]>>;
  roomId: number;
  userId: number;
}
