import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Cat animation - chasing from left to right
  const catX = interpolate(frame, [0, 450], [50, width - 150], {
    extrapolateRight: 'clamp'
  });
  
  // Dog animation - running ahead, slightly faster
  const dogX = interpolate(frame, [0, 450], [200, width + 50], {
    extrapolateRight: 'clamp'
  });
  
  // Vertical bounce effect for both animals
  const catBounce = Math.sin(frame * 0.3) * 10;
  const dogBounce = Math.sin(frame * 0.4) * 8;
  
  // Background elements movement for parallax effect
  const cloudX = interpolate(frame, [0, 450], [0, -200]);
  const grassX = interpolate(frame, [0, 450], [0, -100]);
  
  // Title animation
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const titleY = interpolate(frame, [0, 30], [50, 0]);
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 60%, #90EE90 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 100,
        left: '50%',
        transform: `translateX(-50%) translateY(${titleY}px)`,
        opacity: titleOpacity,
        zIndex: 10
      }}>
        <h1 style={{
          fontSize: 48,
          color: '#2C3E50',
          fontWeight: 'bold',
          textAlign: 'center',
          margin: 0,
          textShadow: '2px 2px 4px rgba(255,255,255,0.8)'
        }}>
          Cat Chases Dog!
        </h1>
      </div>
      
      {/* Background clouds */}
      <div style={{
        position: 'absolute',
        top: 200,
        left: cloudX + 100,
        width: 120,
        height: 60,
        backgroundColor: 'white',
        borderRadius: '50px',
        opacity: 0.8
      }} />
      <div style={{
        position: 'absolute',
        top: 150,
        left: cloudX + 400,
        width: 100,
        height: 50,
        backgroundColor: 'white',
        borderRadius: '40px',
        opacity: 0.7
      }} />
      
      {/* Ground grass effect */}
      <div style={{
        position: 'absolute',
        bottom: 200,
        left: grassX,
        width: width * 2,
        height: 20,
        background: 'repeating-linear-gradient(90deg, #228B22 0px, #32CD32 20px, #228B22 40px)',
        opacity: 0.6
      }} />
      
      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: dogX,
        bottom: 300 + dogBounce,
        fontSize: 80,
        transform: 'scaleX(-1)', // Flip to face left while running right
        filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.3))'
      }}>
        🐕
      </div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        bottom: 290 + catBounce,
        fontSize: 70,
        transform: 'scaleX(-1)', // Flip to face left while running right
        filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.3))'
      }}>
        🐱
      </div>
      
      {/* Motion lines behind cat */}
      <div style={{
        position: 'absolute',
        left: catX - 60,
        bottom: 320,
        width: 40,
        height: 3,
        backgroundColor: '#666',
        borderRadius: '2px',
        opacity: catX > 100 ? 0.6 : 0
      }} />
      <div style={{
        position: 'absolute',
        left: catX - 50,
        bottom: 310,
        width: 30,
        height: 2,
        backgroundColor: '#666',
        borderRadius: '2px',
        opacity: catX > 100 ? 0.4 : 0
      }} />
      
      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 280,
        background: 'linear-gradient(180deg, #90EE90 0%, #228B22 100%)'
      }} />
      
      {/* Paw prints */}
      <div style={{
        position: 'absolute',
        bottom: 350,
        left: Math.max(0, catX - 200),
        fontSize: 20,
        opacity: catX > 150 ? 0.5 : 0
      }}>
        🐾
      </div>
      <div style={{
        position: 'absolute',
        bottom: 360,
        left: Math.max(0, dogX - 250),
        fontSize: 25,
        opacity: dogX > 300 ? 0.5 : 0
      }}>
        🐾
      </div>
      
    </div>
  );
};


export default MyVideo;
