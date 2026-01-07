import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Mouse animation - runs in zigzag pattern
  const mouseX = interpolate(
    frame,
    [0, 150, 300, 450],
    [200, width - 200, 150, width - 100],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  const mouseY = interpolate(
    frame,
    [0, 150, 300, 450],
    [height - 300, height - 600, height - 400, height - 700],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  // Cat animation - follows mouse with delay and pounce
  const catX = interpolate(
    frame,
    [30, 180, 330, 420, 450],
    [100, width - 300, 50, width - 200, width - 120],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  const catY = interpolate(
    frame,
    [30, 180, 330, 420, 450],
    [height - 250, height - 550, height - 350, height - 650, height - 720],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  // Pounce animation
  const catScale = interpolate(
    frame,
    [420, 440, 450],
    [1, 1.5, 1.2],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  // Mouse panic animation
  const mousePanic = interpolate(
    frame,
    [400, 450],
    [0, 20],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  // Catch effect
  const catchEffect = interpolate(
    frame,
    [440, 450],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );

  // Background elements animation
  const grassSway = Math.sin(frame * 0.1) * 2;

  return (
    <div
      style={{
        width,
        height,
        background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 60%, #228B22 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Clouds */}
      <div
        style={{
          position: 'absolute',
          top: 50,
          left: interpolate(frame, [0, 450], [100, 150]),
          width: 100,
          height: 60,
          background: 'white',
          borderRadius: '50px',
          opacity: 0.8
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 80,
          right: interpolate(frame, [0, 450], [150, 200]),
          width: 120,
          height: 70,
          background: 'white',
          borderRadius: '60px',
          opacity: 0.7
        }}
      />

      {/* Grass elements */}
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            bottom: 100 + i * 20,
            left: 50 + i * 120,
            width: 6,
            height: 40,
            background: '#32CD32',
            borderRadius: '3px',
            transform: `rotate(${grassSway + i * 2}deg)`,
            transformOrigin: 'bottom center'
          }}
        />
      ))}

      {/* Mouse */}
      <div
        style={{
          position: 'absolute',
          left: mouseX + Math.sin(frame * 0.5) * mousePanic,
          top: mouseY + Math.cos(frame * 0.5) * mousePanic,
          transform: `scale(${frame > 440 ? 0.5 : 1})`,
          transition: 'transform 0.2s ease'
        }}
      >
        {/* Mouse body */}
        <div
          style={{
            width: 40,
            height: 25,
            background: '#696969',
            borderRadius: '20px',
            position: 'relative'
          }}
        >
          {/* Mouse head */}
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: -15,
              width: 25,
              height: 20,
              background: '#696969',
              borderRadius: '15px'
            }}
          />
          {/* Mouse ears */}
          <div
            style={{
              position: 'absolute',
              top: -10,
              left: -20,
              width: 8,
              height: 8,
              background: '#696969',
              borderRadius: '50%'
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -10,
              left: -8,
              width: 8,
              height: 8,
              background: '#696969',
              borderRadius: '50%'
            }}
          />
          {/* Mouse tail */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: -20,
              width: 30,
              height: 2,
              background: '#696969',
              borderRadius: '2px',
              transform: `rotate(${Math.sin(frame * 0.3) * 20}deg)`,
              transformOrigin: 'left center'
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
          transform: `scale(${catScale})`,
          transition: 'transform 0.1s ease'
        }}
      >
        {/* Cat body */}
        <div
          style={{
            width: 80,
            height: 45,
            background: '#FF8C00',
            borderRadius: '25px',
            position: 'relative'
          }}
        >
          {/* Cat stripes */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 15,
              width: 50,
              height: 3,
              background: '#FF4500',
              borderRadius: '2px'
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 20,
              left: 15,
              width: 50,
              height: 3,
              background: '#FF4500',
              borderRadius: '2px'
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 30,
              left: 15,
              width: 50,
              height: 3,
              background: '#FF4500',
              borderRadius: '2px'
            }}
          />
          
          {/* Cat head */}
          <div
            style={{
              position: 'absolute',
              top: -10,
              left: -25,
              width: 35,
              height: 30,
              background: '#FF8C00',
              borderRadius: '20px'
            }}
          />
          
          {/* Cat ears */}
          <div
            style={{
              position: 'absolute',
              top: -15,
              left: -30,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '12px solid #FF8C00'
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -15,
              left: -10,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '12px solid #FF8C00'
            }}
          />
          
          {/* Cat eyes */}
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: -22,
              width: 4,
              height: 6,
              background: '#00FF00',
              borderRadius: '50%'
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: -12,
              width: 4,
              height: 6,
              background: '#00FF00',
              borderRadius: '50%'
            }}
          />
          
          {/* Cat tail */}
          <div
            style={{
              position: 'absolute',
              top: 5,
              right: -25,
              width: 35,
              height: 8,
              background: '#FF8C00',
              borderRadius: '10px',
              transform: `rotate(${Math.sin(frame * 0.2) * 15 + 30}deg)`,
              transformOrigin: 'left center'
            }}
          />
          
          {/* Cat legs */}
          <div
            style={{
              position: 'absolute',
              bottom: -15,
              left: 10,
              width: 8,
              height: 15,
              background: '#FF8C00',
              borderRadius: '4px'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -15,
              left: 25,
              width: 8,
              height: 15,
              background: '#FF8C00',
              borderRadius: '4px'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -15,
              right: 25,
              width: 8,
              height: 15,
              background: '#FF8C00',
              borderRadius: '4px'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -15,
              right: 10,
              width: 8,
              height: 15,
              background: '#FF8C00',
              borderRadius: '4px'
            }}
          />
        </div>
      </div>

      {/* Catch effect */}
      {catchEffect > 0 && (
        <>
          {/* Stars effect */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: catX + 40 + Math.cos(i * 60 * Math.PI / 180) * 50,
                top: catY + 20 + Math.sin(i * 60 * Math.PI / 180) * 50,
                width: 20,
                height: 20,
                color: '#FFD700',
                fontSize: '20px',
                opacity: catchEffect,
                transform: `scale(${catchEffect * 2})`
              }}
            >
              ⭐
            </div>
          ))}
          
          {/* Success text */}
          <div
            style={{
              position: '

export default MyVideo;
