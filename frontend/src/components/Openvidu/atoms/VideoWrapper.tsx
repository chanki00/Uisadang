// VideoWrapper.tsx

import React, { useState } from "react";
import "./VideoWrapper.css";

interface VideoWrapperProps {
  children: React.ReactNode; // 실제 LiveKit 영상 트랙 컴포넌트
}

const VideoWrapper: React.FC<VideoWrapperProps> = ({ children }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`video-wrapper ${isExpanded ? 'expanded' : ''}`}>
      <button className="expand-button" onClick={() => setIsExpanded(prev => !prev)}>
        {isExpanded ? "축소" : "확장"}
      </button>
      <div className="video-content">
        {children}
      </div>
    </div>
  );
};

export default VideoWrapper;
