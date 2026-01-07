import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Animation values
  const dogX = interpolate(frame, [0, 300, 450], [-200, 400, 600], { extrapolateRight: 'clamp' });
  const catX = interpolate(frame, [0, 300, 450], [600, 200, 200], { extrapolateRight: 'clamp' });
  const dogScale = interpolate(frame, [300, 330], [1, 1.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const catchOpacity = interpolate(frame, [330, 360], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shakeX = frame > 330 ? Math.sin(frame * 0.5) * 10 : 0;
  
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const titleY = interpolate(frame, [0, 30], [50, 0]);

  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 100,
        left: 0,
        right: 0,
        textAlign: 'center',
        opacity: titleOpacity,
        transform: `translateY(${titleY}px)`
      }}>
        <h1 style={{
          fontSize: 48,
          color: '#2C3E50',
          fontWeight: 'bold',
          margin: 0,
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          Dog Catches Cat!
        </h1>
      </div>

      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 200,
        background: '#228B22',
        borderRadius: '50% 50% 0 0 / 20px 20px 0 0'
      }} />

      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: dogX,
        bottom: 200,
        transform: `scale(${dogScale}) translateX(${shakeX}px)`,
        fontSize: 120,
        zIndex: 2
      }}>
        🐕
      </div>

      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        bottom: 200,
        transform: `translateX(${shakeX * 0.5}px)`,
        fontSize: 100,
        zIndex: 1
      }}>
        🐱
      </div>

      {/* Catch effect */}
      <div style={{
        position: 'absolute',
        left: catX + 50,
        bottom: 250,
        opacity: catchOpacity,
        fontSize: 60
      }}>
        💥
      </div>

      {/* Running dust clouds */}
      <div style={{
        position: 'absolute',
        left: dogX - 100,
        bottom: 180,
        opacity: frame < 330 ? 0.6 : 0,
        fontSize: 40
      }}>
        💨
      </div>
      
      <div style={{
        position: 'absolute',
        left: catX - 80,
        bottom: 180,
        opacity: frame < 330 ? 0.5 : 0,
        fontSize: 30
      }}>
        💨
      </div>

      {/* Success message */}
      {frame > 360 && (
        <div style={{
          position: 'absolute',
          bottom: 400,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: interpolate(frame, [360, 390], [0, 1], { extrapolateRight: 'clamp' })
        }}>
          <h2 style={{
            fontSize: 36,
            color: '#E74C3C',
            fontWeight: 'bold',
            margin: 0,
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            Gotcha! 🎉
          </h2>
        </div>
      )}
    </div>
  );
};


export default MyVideo;
