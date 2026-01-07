import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Cat animation - chasing from left to right
  const catX = interpolate(frame, [0, 450], [100, width - 150], {
    extrapolateRight: 'clamp'
  });
  
  // Dog animation - running away, slightly ahead
  const dogX = interpolate(frame, [0, 450], [200, width - 100], {
    extrapolateRight: 'clamp'
  });
  
  // Vertical bouncing for running effect
  const catBounce = interpolate(frame % 20, [0, 10, 20], [0, -15, 0]);
  const dogBounce = interpolate((frame + 10) % 20, [0, 10, 20], [0, -12, 0]);
  
  // Background elements animation
  const cloud1X = interpolate(frame, [0, 450], [width, -200]);
  const cloud2X = interpolate(frame, [0, 450], [width + 300, -100]);
  
  // Title animation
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
          fontSize: 60,
          fontWeight: 'bold',
          color: '#2C3E50',
          margin: 0,
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          CAT vs DOG
        </h1>
        <p style={{
          fontSize: 24,
          color: '#34495E',
          margin: '10px 0'
        }}>
          The Chase Begins!
        </p>
      </div>

      {/* Clouds */}
      <div style={{
        position: 'absolute',
        top: 150,
        left: cloud1X,
        width: 150,
        height: 80,
        background: 'white',
        borderRadius: '50px',
        opacity: 0.8
      }} />
      <div style={{
        position: 'absolute',
        top: 200,
        left: cloud2X,
        width: 120,
        height: 60,
        background: 'white',
        borderRadius: '40px',
        opacity: 0.6
      }} />

      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 300,
        background: 'linear-gradient(180deg, #90EE90 0%, #228B22 100%)'
      }} />

      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        bottom: 400 + catBounce,
        fontSize: 80,
        transform: 'scaleX(-1)',
        filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.3))'
      }}>
        🐱
      </div>

      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: dogX,
        bottom: 400 + dogBounce,
        fontSize: 90,
        transform: 'scaleX(-1)',
        filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.3))'
      }}>
        🐕
      </div>

      {/* Motion lines behind cat */}
      <div style={{
        position: 'absolute',
        left: catX - 80,
        bottom: 430,
        fontSize: 30,
        color: '#FFD700',
        opacity: 0.7
      }}>
        💨
      </div>

      {/* Motion lines behind dog */}
      <div style={{
        position: 'absolute',
        left: dogX - 90,
        bottom: 440,
        fontSize: 25,
        color: '#FFD700',
        opacity: 0.6
      }}>
        💨
      </div>

      {/* Paw prints */}
      <div style={{
        position: 'absolute',
        left: interpolate(catX, [0, width], [50, width - 200]),
        bottom: 350,
        fontSize: 20,
        color: '#8B4513',
        opacity: 0.5
      }}>
        🐾
      </div>
      <div style={{
        position: 'absolute',
        left: interpolate(catX, [0, width], [120, width - 130]),
        bottom: 360,
        fontSize: 20,
        color: '#8B4513',
        opacity: 0.5
      }}>
        🐾
      </div>

      {/* Fun elements */}
      <div style={{
        position: 'absolute',
        right: 50,
        bottom: 600,
        fontSize: 40
      }}>
        🌳
      </div>
      <div style={{
        position: 'absolute',
        left: 30,
        bottom: 500,
        fontSize: 30
      }}>
        🌻
      </div>

      {/* Bottom text */}
      <div style={{
        position: 'absolute',
        bottom: 50,
        left: 0,
        right: 0,
        textAlign: 'center'
      }}>
        <p style={{
          fontSize: 28,
          color: '#2C3E50',
          margin: 0,
          fontWeight: 'bold',
          opacity: interpolate(frame, [300, 450], [0, 1])
        }}>
          Who will win? 🏃‍♂️💨
        </p>
      </div>
    </div>
  );
};


export default MyVideo;
