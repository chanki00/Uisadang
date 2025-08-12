import React from "react";
import "./RecordingList.css"; // 스타일 분리

export type Recording = {
  name: string;
};

interface Props {
  recordings: Recording[];
//   onPlay: (name: string) => void;
//   onDelete: (name: string) => void;
}

const RecordingList: React.FC<Props> = ({ recordings }) => {
  if (recordings.length === 0) {
    return <span>There are no recordings available</span>;
  }

  return (
    <div id="recording-list">
      {recordings.map((recording) => (
        <div key={recording.name} className="recording-container" id={recording.name}>
          <i className="fa-solid fa-file-video"></i>
          <div className="recording-info">
            <p className="recording-name">{recording.name}</p>
          </div>
          <div className="recording-actions">
            <button
              title="Play"
              className="icon-button"
            //   onClick={() => onPlay(recording.name)}
            >
              <i className="fa-solid fa-play"></i>
            </button>
            <button
              title="Delete"
              className="icon-button delete-button"
            //   onClick={() => onDelete(recording.name)}
            >
              <i className="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecordingList;
