import React, { useState } from 'react';
import './FlipVideo.css';

const FlipVideo = ({ children }: { children: React.ReactNode }) => {
  const [flip, setFlip] = useState(false);

  return (
    <div className={`flip-video-wrapper ${flip ? 'flip' : ''}`}>
      <div className="flip-video-container">
        {children} {/* 여기에 OpenVidu의 video or subscriber */}
        <button
          className="flip-button"
          onClick={() => setFlip(!flip)}
        >
          {flip ? '🔽 펼치기' : '🔼 접기'}
        </button>
      </div>
    </div>
  );
};

export default FlipVideo;
