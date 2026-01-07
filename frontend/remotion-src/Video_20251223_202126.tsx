import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Scene phases
  const mouseRunPhase = [0, 180]; // Mouse runs across screen
  const catChasePhase = [60, 300]; // Cat starts chasing
  const catchPhase = [300, 360]; // Cat catches mouse
  const celebrationPhase = [360, 450]; // Victory celebration

  // Mouse animation
  const mouseX = interpolate(
    frame,
    [0, 180, 300, 320],
    [100, width - 200, width - 300, width - 280],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const mouseY = interpolate(
    frame,
    [0, 90, 180, 250, 300],
    [height - 200, height - 250, height - 180, height - 220, height - 200],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const mouseScale = interpolate(
    frame,
    [300, 320, 340],
    [1, 0.8, 0.6],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const mouseOpacity = interpolate(
    frame,
    [340, 360],
    [1, 0.3],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Cat animation
  const catX = interpolate(
    frame,
    [60, 120, 240, 300, 320],
    [50, 200, width - 400, width - 350, width - 320],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const catY = interpolate(
    frame,
    [60, 150, 240, 300],
    [height - 180, height - 230, height - 160, height - 180],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const catScale = interpolate(
    frame,
    [300, 320, 360, 400],
    [1, 1.2, 1.3, 1.1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Pounce effect
  const pounceRotation = interpolate(
    frame,
    [280, 300, 320],
    [0, -15, 5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Victory celebration
  const celebrationBounce = interpolate(
    frame,
    [360, 380, 400, 420, 440],
    [0, -20, 0, -15, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Background elements
  const backgroundShake = interpolate(
    frame,
    [300, 310, 320],
    [0, 5, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Speed lines during chase
  const speedLinesOpacity = interpolate(
    frame,
    [120, 140, 280, 300],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Dust clouds
  const dustOpacity = interpolate(
    frame,
    [300, 320, 340],
    [0, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Success text
  const textOpacity = interpolate(
    frame,
    [360, 390, 420, 450],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const textScale = interpolate(
    frame,
    [360, 380, 400],
    [0.5, 1.2, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        width,
        height,
        background: 'linear-gradient(135deg, #87CEEB 0%, #98FB98 50%, #DEB887 100%)',
        position: 'relative',
        overflow: 'hidden',
        transform: `translateX(${backgroundShake}px)`,
      }}
    >
      {/* Floor */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '150px',
          background: 'linear-gradient(to bottom, #8B4513, #A0522D)',
          borderTop: '3px solid #654321',
        }}
      />

      {/* Speed lines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${20 + i * 120}px`,
            top: `${height / 2 + Math.sin(i) * 100}px`,
            width: '60px',
            height: '3px',
            background: `linear-gradient(90deg, transparent, rgba(255,255,255,${speedLinesOpacity}), transparent)`,
            borderRadius: '2px',
            transform: `rotate(${Math.sin(frame * 0.1 + i) * 5}deg)`,
          }}
        />
      ))}

      {/* Mouse */}
      <div
        style={{
          position: 'absolute',
          left: mouseX,
          top: mouseY,
          transform: `scale(${mouseScale}) rotate(${Math.sin(frame * 0.3) * 5}deg)`,
          opacity: mouseOpacity,
          transition: 'all 0.1s ease-out',
        }}
      >
        {/* Mouse body */}
        <div
          style={{
            width: '40px',
            height: '60px',
            background: '#D3D3D3',
            borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
            position: 'relative',
            border: '2px solid #A9A9A9',
          }}
        >
          {/* Mouse ears */}
          <div
            style={{
              position: 'absolute',
              top: '5px',
              left: '8px',
              width: '8px',
              height: '8px',
              background: '#FFB6C1',
              borderRadius: '50%',
              border: '1px solid #A9A9A9',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '5px',
              right: '8px',
              width: '8px',
              height: '8px',
              background: '#FFB6C1',
              borderRadius: '50%',
              border: '1px solid #A9A9A9',
            }}
          />
          {/* Mouse eyes */}
          <div
            style={{
              position: 'absolute',
              top: '18px',
              left: '10px',
              width: '4px',
              height: '4px',
              background: '#000',
              borderRadius: '50%',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '18px',
              right: '10px',
              width: '4px',
              height: '4px',
              background: '#000',
              borderRadius: '50%',
            }}
          />
          {/* Mouse tail */}
          <div
            style={{
              position: 'absolute',
              left: '-15px',
              top: '10px',
              width: '20px',
              height: '2px',
              background: '#A9A9A9',
              borderRadius: '2px',
              transform: `rotate(${Math.sin(frame * 0.2) * 20}deg)`,
              transformOrigin: 'right center',
            }}
          />
        </div>
      </div>

      {/* Cat */}
      <div
        style={{
          position: 'absolute',
          left: catX,
          top: catY + celebrationBounce,
          transform: `scale(${catScale}) rotate(${pounceRotation}deg)`,
          transformOrigin: 'center bottom',
        }}
      >
        {/* Cat body */}
        <div
          style={{
            width: '80px',
            height: '60px',
            background: '#FFA500',
            borderRadius: '40px 40px 30px 30px',
            position: 'relative',
            border: '3px solid #FF8C00',
          }}
        >
          {/* Cat stripes */}
          <div
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              width: '60px',
              height: '3px',
              background: '#FF6347',
              borderRadius: '2px',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '20px',
              left: '15px',
              width: '50px',
              height: '3px',
              background: '#FF6347',
              borderRadius: '2px',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '30px',
              left: '10px',
              width: '60px',
              height: '3px',
              background: '#FF6347',
              borderRadius: '2px',
            }}
          />

          {/* Cat head */}
          <div
            style={{
              position: 'absolute',
              top: '-35px',
              left: '10px',
              width: '60px',
              height: '50px',
              background: '#FFA500',
              borderRadius: '50%',
              border: '3px solid #FF8C00',
            }}
          >
            {/* Cat ears */}
            <div
              style={{
                position: 'absolute',
                top: '-8px',
                left: '10px',
                width: '0',
                height: '0',
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '15px solid #FFA500',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '-8px',
                right: '10px',
                width: '0',
                height: '0',
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '15px solid #FFA500',
              }}
            />
            {/* Cat eyes */}
            <div
              style={{
                position: 'absolute',
                top: '15px',
                left: '15px',
                width: '8px',
                height: '8px',
                background: '#32CD32',
                borderRadius: '50%',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',

export default MyVideo;
