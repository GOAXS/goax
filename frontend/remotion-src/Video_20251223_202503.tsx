import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Cat movement - starts from left, chases across screen
  const catX = interpolate(frame, [0, 450], [50, width - 100], {
    extrapolateRight: 'clamp'
  });
  
  // Dog movement - starts ahead, runs away
  const dogX = interpolate(frame, [0, 450], [200, width - 50], {
    extrapolateRight: 'clamp'
  });
  
  // Bounce effect for running
  const catBounce = Math.abs(Math.sin(frame * 0.3)) * 10;
  const dogBounce = Math.abs(Math.sin(frame * 0.4)) * 8;
  
  // Title animation
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const titleY = interpolate(frame, [0, 30], [-50, 0]);
  
  // Dust clouds behind animals
  const dustOpacity = interpolate(frame, [30, 450], [0, 0.6], {
    extrapolateLeft: 'clamp'
  });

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
          fontWeight: 'bold',
          color: '#2C3E50',
          margin: 0,
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          Cat Chasing Dog!
        </h1>
      </div>

      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 200,
        background: '#8FBC8F',
        borderTop: '5px solid #228B22'
      }} />

      {/* Dust cloud behind cat */}
      <div style={{
        position: 'absolute',
        left: catX - 30,
        bottom: 180,
        width: 40,
        height: 20,
        background: '#D2B48C',
        borderRadius: '50%',
        opacity: dustOpacity,
        filter: 'blur(3px)'
      }} />

      {/* Dust cloud behind dog */}
      <div style={{
        position: 'absolute',
        left: dogX - 25,
        bottom: 175,
        width: 35,
        height: 18,
        background: '#D2B48C',
        borderRadius: '50%',
        opacity: dustOpacity,
        filter: 'blur(2px)'
      }} />

      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        bottom: 200 - catBounce,
        fontSize: 60,
        transform: 'scaleX(-1)',
        filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.2))'
      }}>
        🐱
      </div>

      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: dogX,
        bottom: 200 - dogBounce,
        fontSize: 70,
        transform: 'scaleX(-1)',
        filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.2))'
      }}>
        🐕
      </div>

      {/* Motion lines behind cat */}
      <div style={{
        position: 'absolute',
        left: catX - 60,
        bottom: 230,
        opacity: dustOpacity,
        color: '#666'
      }}>
        <div style={{
          fontSize: 20,
          transform: 'rotate(-10deg)'
        }}>💨</div>
      </div>

      {/* Motion lines behind dog */}
      <div style={{
        position: 'absolute',
        left: dogX - 80,
        bottom: 240,
        opacity: dustOpacity,
        color: '#666'
      }}>
        <div style={{
          fontSize: 24,
          transform: 'rotate(-15deg)'
        }}>💨</div>
      </div>

      {/* Decorative clouds */}
      <div style={{
        position: 'absolute',
        top: 150,
        left: 100,
        fontSize: 40,
        opacity: 0.7
      }}>☁️</div>
      
      <div style={{
        position: 'absolute',
        top: 200,
        right: 150,
        fontSize: 35,
        opacity: 0.6
      }}>☁️</div>

      <div style={{
        position: 'absolute',
        top: 120,
        right: 80,
        fontSize: 30,
        opacity: 0.5
      }}>☁️</div>

    </div>
  );
};


export default MyVideo;
