import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Mouse movement - starts from right, moves left, then gets caught
  const mouseX = interpolate(
    frame,
    [0, 150, 300, 450],
    [width * 0.8, width * 0.6, width * 0.4, width * 0.3],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const mouseY = interpolate(
    frame,
    [0, 150, 300, 450],
    [height * 0.6, height * 0.4, height * 0.7, height * 0.5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Cat movement - chases the mouse
  const catX = interpolate(
    frame,
    [30, 180, 330, 450],
    [width * 0.2, width * 0.4, width * 0.2, width * 0.25],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const catY = interpolate(
    frame,
    [30, 180, 330, 450],
    [height * 0.7, height * 0.5, height * 0.8, height * 0.52],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Cat pounce animation (final catch)
  const catPounceScale = interpolate(
    frame,
    [400, 420, 450],
    [1, 1.3, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Mouse panic animation (shaking)
  const mousePanicX = frame > 350 ? Math.sin(frame * 0.8) * 5 : 0;
  const mousePanicY = frame > 350 ? Math.cos(frame * 0.6) * 3 : 0;

  // Mouse visibility (gets caught)
  const mouseOpacity = interpolate(
    frame,
    [420, 450],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Background elements
  const backgroundOpacity = interpolate(
    frame,
    [0, 60],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Success text animation
  const successTextOpacity = interpolate(
    frame,
    [420, 450],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const successTextScale = interpolate(
    frame,
    [420, 450],
    [0.5, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Running animation for mouse (tail movement)
  const mouseTailRotation = Math.sin(frame * 0.3) * 20;

  // Cat tail animation
  const catTailRotation = Math.sin(frame * 0.2) * 15;

  return (
    <div
      style={{
        width,
        height,
        background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 50%, #8FBC8F 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Floor */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '30%',
          background: 'linear-gradient(180deg, #D2B48C 0%, #8B7355 100%)',
          opacity: backgroundOpacity,
        }}
      />

      {/* Clouds */}
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: `${10 + i * 8}%`,
            left: `${20 + i * 30}%`,
            width: 80,
            height: 40,
            background: 'white',
            borderRadius: '50px',
            opacity: backgroundOpacity * 0.8,
            transform: `translateX(${interpolate(frame, [0, 450], [0, -50]) + i * 20}px)`,
          }}
        />
      ))}

      {/* Mouse */}
      <div
        style={{
          position: 'absolute',
          left: mouseX + mousePanicX,
          top: mouseY + mousePanicY,
          transform: 'translate(-50%, -50%)',
          opacity: mouseOpacity,
        }}
      >
        {/* Mouse body */}
        <div
          style={{
            width: 40,
            height: 25,
            background: '#D3D3D3',
            borderRadius: '50% 20% 50% 20%',
            position: 'relative',
          }}
        >
          {/* Mouse ears */}
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: 5,
              width: 8,
              height: 8,
              background: '#FFB6C1',
              borderRadius: '50%',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: 15,
              width: 8,
              height: 8,
              background: '#FFB6C1',
              borderRadius: '50%',
            }}
          />
          {/* Mouse eye */}
          <div
            style={{
              position: 'absolute',
              top: 5,
              left: 25,
              width: 4,
              height: 4,
              background: 'black',
              borderRadius: '50%',
            }}
          />
          {/* Mouse tail */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: -15,
              width: 20,
              height: 2,
              background: '#D3D3D3',
              borderRadius: '2px',
              transformOrigin: 'right center',
              transform: `rotate(${mouseTailRotation}deg)`,
            }}
          />
        </div>
      </div>

      {/* Cat */}
      <div
        style={{
          position: 'absolute',
          left: catX,
          top: catY,
          transform: `translate(-50%, -50%) scale(${catPounceScale})`,
        }}
      >
        {/* Cat body */}
        <div
          style={{
            width: 60,
            height: 35,
            background: '#FF8C00',
            borderRadius: '60% 40% 60% 40%',
            position: 'relative',
          }}
        >
          {/* Cat head */}
          <div
            style={{
              position: 'absolute',
              top: -20,
              left: 35,
              width: 35,
              height: 30,
              background: '#FF8C00',
              borderRadius: '50% 50% 40% 40%',
            }}
          >
            {/* Cat ears */}
            <div
              style={{
                position: 'absolute',
                top: -8,
                left: 5,
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '15px solid #FF8C00',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -8,
                right: 5,
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '15px solid #FF8C00',
              }}
            />
            {/* Cat eyes */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                left: 8,
                width: 6,
                height: 6,
                background: 'green',
                borderRadius: '50%',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 6,
                height: 6,
                background: 'green',
                borderRadius: '50%',
              }}
            />
            {/* Cat nose */}
            <div
              style={{
                position: 'absolute',
                top: 15,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 4,
                height: 3,
                background: 'pink',
                borderRadius: '50% 50% 50% 50%',
              }}
            />
          </div>
          {/* Cat tail */}
          <div
            style={{
              position: 'absolute',
              top: 5,
              left: -25,
              width: 30,
              height: 8,
              background: '#FF8C00',
              borderRadius: '10px',
              transformOrigin: 'right center',
              transform: `rotate(${catTailRotation}deg)`,
            }}
          />
          {/* Cat legs */}
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                bottom: -15,
                left: 10 + i * 12,
                width: 8,
                height: 15,
                background: '#FF8C00',
                borderRadius: '4px',
              }}
            />
          ))}
        </div>
      </div>

      {/* Success text */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${successTextScale})`,
          opacity: successTextOpacity,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 48,
            fontWeight: 'bold',
            color: '#FF6347',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            marginBottom: 10,
          }}
        >
          CAUGHT! 🎉
        </div>
        <div
          style={{
            fontSize: 24,
            color: '#4169E1',
            fontWeight: 'bold',
          }}
        >
          Mission Complete!
        </div>
      </div>

      {/* Dust particles during chase */}
      {frame > 100 && frame < 420 && [...Array(5)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: catX - 20 + i * 5,
            top: catY + 20,
            width: 4,
            height: 4,
            background: '#D2B48C',
            borderRadius: '50%',
            opacity: 0.6,
            transform: `translateY(${Math.sin(frame * 0.3 + i) * 10}px)`,
          }}
        />
      ))}

export default MyVideo;
