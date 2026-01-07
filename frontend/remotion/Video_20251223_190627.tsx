import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from 'remotion';

typescript
const VideoComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  
  // Animation timings
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const titleScale = spring({
    frame: frame - 15,
    fps,
    config: { damping: 10, stiffness: 100 }
  });
  
  const catPosition = interpolate(frame, [60, 150], [-200, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dogPosition = interpolate(frame, [90, 180], [200, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  
  const heartScale = spring({
    frame: frame - 240,
    fps,
    config: { damping: 8, stiffness: 120 }
  });
  
  const heartOpacity = interpolate(frame, [240, 270], [0, 1]);
  const finalTextOpacity = interpolate(frame, [330, 390], [0, 1]);
  
  // Floating animation for heart
  const heartFloat = Math.sin((frame - 240) * 0.1) * 10;
  
  // Background gradient animation
  const gradientShift = interpolate(frame, [0, 450], [0, 360]);
  
  return (
    <div 
      style={{
        width,
        height,
        background: `linear-gradient(${gradientShift}deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: 100,
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
        }}
      >
        <h1
          style={{
            fontSize: 60,
            color: '#ffffff',
            textAlign: 'center',
            margin: 0,
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
            fontWeight: 'bold'
          }}
        >
          Best Friends
        </h1>
      </div>

      {/* Cat */}
      <div
        style={{
          position: 'absolute',
          left: width / 2 - 100 + catPosition,
          top: height / 2 - 50,
          fontSize: 120,
          transform: 'rotate(-10deg)',
          filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.2))'
        }}
      >
        🐱
      </div>

      {/* Dog */}
      <div
        style={{
          position: 'absolute',
          right: width / 2 - 100 - dogPosition,
          top: height / 2 - 50,
          fontSize: 120,
          transform: 'rotate(10deg)',
          filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.2))'
        }}
      >
        🐶
      </div>

      {/* Heart */}
      <div
        style={{
          position: 'absolute',
          top: height / 2 - 100 + heartFloat,
          opacity: heartOpacity,
          transform: `scale(${heartScale})`,
          fontSize: 80,
          filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.2))'
        }}
      >
        ❤️
      </div>

      {/* Final text */}
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          opacity: finalTextOpacity,
        }}
      >
        <h2
          style={{
            fontSize: 40,
            color: '#ffffff',
            textAlign: 'center',
            margin: 0,
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
            fontWeight: 'bold'
          }}
        >
          Forever Together
        </h2>
      </div>

      {/* Decorative paw prints */}
      <div
        style={{
          position: 'absolute',
          top: 50,
          left: 50,
          fontSize: 30,
          opacity: interpolate(frame, [150, 200], [0, 0.7]),
          transform: `rotate(${interpolate(frame, [150, 450], [0, 360])}deg)`
        }}
      >
        🐾
      </div>
      
      <div
        style={{
          position: 'absolute',
          bottom: 50,
          right: 50,
          fontSize: 30,
          opacity: interpolate(frame, [180, 230], [0, 0.7]),
          transform: `rotate(${interpolate(frame, [180, 450], [0, -360])}deg)`
        }}
      >
        🐾
      </div>
    </div>
  );
};

export default VideoComponent;
