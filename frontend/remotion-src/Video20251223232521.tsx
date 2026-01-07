import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  
  // Background gradient animation
  const bgHue = interpolate(frame, [0, 450], [220, 280]);
  
  // Cat animation - running across screen with bounce
  const catProgress = spring({
    frame,
    fps,
    config: { damping: 8, stiffness: 100 }
  });
  const catX = interpolate(catProgress, [0, 1], [width * 0.1, width * 0.8]);
  const catBounce = Math.sin(frame * 0.8) * 20;
  const catRotation = interpolate(frame, [0, 450], [0, 720]);
  
  // Dog animation - chasing behind with eager motion
  const dogDelay = Math.max(0, frame - 20);
  const dogProgress = spring({
    frame: dogDelay,
    fps,
    config: { damping: 6, stiffness: 120 }
  });
  const dogX = interpolate(dogProgress, [0, 1], [width * 0.05, width * 0.7]);
  const dogBounce = Math.sin((frame + 30) * 1.2) * 30;
  const dogTail = Math.sin(frame * 1.5) * 15;
  
  // Dust clouds animation
  const dustOpacity = interpolate(
    Math.sin(frame * 0.3),
    [-1, 1],
    [0.3, 0.8]
  );
  
  // Title animation
  const titleScale = spring({
    frame: frame - 60,
    fps,
    config: { damping: 12, stiffness: 200 }
  });
  const titleOpacity = interpolate(frame, [60, 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  // Motion blur effect for speed
  const motionBlur = interpolate(frame, [100, 200], [0, 3]);

  return (
    <AbsoluteFill>
      {/* Animated gradient background */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(135deg, 
            hsl(${bgHue}, 70%, 85%) 0%, 
            hsl(${bgHue + 40}, 60%, 75%) 50%, 
            hsl(${bgHue + 80}, 80%, 90%) 100%)`
        }}
      />
      
      {/* Ground with perspective */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, 
            transparent 60%, 
            rgba(0, 0, 0, 0.1) 70%, 
            rgba(0, 0, 0, 0.2) 100%)`
        }}
      />
      
      {/* Dust clouds */}
      <div
        style={{
          position: 'absolute',
          left: catX - 80,
          top: height * 0.7,
          width: 60,
          height: 30,
          background: 'rgba(139, 69, 19, 0.3)',
          borderRadius: '50px',
          opacity: dustOpacity,
          filter: 'blur(8px)',
          transform: `scale(${1 + motionBlur * 0.3})`
        }}
      />
      
      <div
        style={{
          position: 'absolute',
          left: dogX - 100,
          top: height * 0.72,
          width: 80,
          height: 35,
          background: 'rgba(139, 69, 19, 0.4)',
          borderRadius: '50px',
          opacity: dustOpacity * 0.8,
          filter: 'blur(12px)',
          transform: `scale(${1 + motionBlur * 0.4})`
        }}
      />
      
      {/* Cat */}
      <div
        style={{
          position: 'absolute',
          left: catX,
          top: height * 0.5 + catBounce,
          fontSize: 120,
          transform: `rotate(${catRotation}deg) scaleX(-1)`,
          filter: `blur(${motionBlur}px)`,
          textShadow: '0 10px 30px rgba(0,0,0,0.3)',
          zIndex: 10
        }}
      >
        🐱
      </div>
      
      {/* Dog */}
      <div
        style={{
          position: 'absolute',
          left: dogX,
          top: height * 0.52 + dogBounce,
          fontSize: 100,
          transform: `scaleX(-1) rotate(${dogTail}deg)`,
          filter: `blur(${motionBlur * 0.7}px)`,
          textShadow: '0 8px 25px rgba(0,0,0,0.4)',
          zIndex: 9
        }}
      >
        🐕
      </div>
      
      {/* Speed lines */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: catX - 200 - i * 30,
            top: height * 0.4 + i * 40,
            width: interpolate(frame % 60, [0, 59], [100, 200]),
            height: 3,
            background: `linear-gradient(90deg, 
              transparent 0%, 
              rgba(255,255,255,0.6) 50%, 
              transparent 100%)`,
            opacity: interpolate(frame % 60, [0, 30, 59], [0, 1, 0]),
            borderRadius: '2px'
          }}
        />
      ))}
      
      {/* Dramatic title */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column'
        }}
      >
        <h1
          style={{
            fontSize: 80,
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
            fontFamily: 'Arial, sans-serif',
            textShadow: `
              0 0 20px rgba(255,255,255,0.8),
              0 0 40px rgba(255,255,255,0.6),
              0 0 60px rgba(255,255,255,0.4),
              2px 2px 4px rgba(0,0,0,0.8)
            `,
            opacity: titleOpacity,
            transform: `scale(${titleScale}) rotate(-5deg)`,
            letterSpacing: '4px',
            background: 'linear-gradient(45deg, #ff6b6b, #ffd93d, #6bcf7f)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            padding: '0 40px'
          }}
        >
          THE CHASE
        </h1>
        
        <div
          style={{
            fontSize: 40,
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'center',
            fontFamily: 'Arial, sans-serif',
            marginTop: 20,
            opacity: interpolate(frame, [120, 150], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp'
            }),
            textShadow: '2px 2px 8px rgba(0,0,0,0.7)',
            fontStyle: 'italic'
          }}
        >
          Never Ending Story
        </div>
      </AbsoluteFill>
      
      {/* Cinematic vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle, transparent 40%, rgba(0,0,0,0.4) 100%)',
          pointerEvents: 'none'
        }}
      />
    </AbsoluteFill>
  );
};


export default MyVideo;
