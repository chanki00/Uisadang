// // components/HLSPlayer.tsx
// import { useEffect, useRef } from 'react';
// // import Hls from 'hls.js';

// interface HLSPlayerProps {
//   src: string;
// }

// const HLSPlayer = ({ src }: HLSPlayerProps) => {
//   const videoRef = useRef<HTMLVideoElement | null>(null);

//   useEffect(() => {
//     const video = videoRef.current;
//     if (!video) return;

//     if (video.canPlayType('application/vnd.apple.mpegurl')) {
//       video.src = src;
//     } else if (Hls.isSupported()) {
//       const hls = new Hls();
//       hls.loadSource(src);
//       hls.attachMedia(video);
//     } else {
//       console.error('HLS not supported');
//     }
//   }, [src]);

//   return (
//     <video
//       ref={videoRef}
//       controls
//       autoPlay
//       muted
//       style={{ width: '100%', maxWidth: '900px', borderRadius: '12px' }}
//     />
//   );
// };

// export default HLSPlayer;
