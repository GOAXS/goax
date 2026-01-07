import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Cat position (chasing from left to right, then turning back)
  const catX = interpolate(
    frame,
    [0, 200, 300, 450],
    [100, width - 200, width - 200, 50],
    { extrapolateRight: 'clamp' }
  );
  
  const catY = interpolate(
    frame,
    [0, 150, 300, 450],
    [height - 300, height - 400, height - 350, height - 250],
    { extrapolateRight: 'clamp' }
  );
  
  // Dog position (running away, then chasing back)
  const dogX = interpolate(
    frame,
    [0, 200, 300, 450],
    [width - 150, 100, 100, width - 100],
    { extrapolateRight: 'clamp' }
  );
  
  const dogY = interpolate(
    frame,
    [0, 150, 300, 450],
    [height - 280, height - 380, height - 330, height - 230],
    { extrapolateRight: 'clamp' }
  );
  
  // Running animation (bounce effect)
  const bounce = Math.sin(frame * 0.5) * 10;
  
  // Cat flip when turning around
  const catFlip = frame > 250 ? 'scaleX(-1)' : 'scaleX(1)';
  
  // Dog flip when turning around
  const dogFlip = frame > 250 ? 'scaleX(-1)' : 'scaleX(1)';
  
  // Title animation
  const titleOpacity = interpolate(frame, [0, 60], [0, 1], { extrapolateRight: 'clamp' });
  const titleY = interpolate(frame, [0, 60], [-50, 0], { extrapolateRight: 'clamp' });
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(135deg, #87CEEB, #98FB98)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: '200px',
        background: 'linear-gradient(to bottom, #90EE90, #228B22)',
        borderRadius: '50% 50% 0 0'
      }} />
      
      {/* Clouds */}
      <div style={{
        position: 'absolute',
        top: '100px',
        left: '20%',
        width: '120px',
        height: '60px',
        background: 'white',
        borderRadius: '50px',
        opacity: 0.8
      }} />
      
      <div style={{
        position: 'absolute',
        top: '150px',
        right: '15%',
        width: '100px',
        height: '50px',
        background: 'white',
        borderRadius: '50px',
        opacity: 0.7
      }} />
      
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: `${50 + titleY}px`,
        left: '50%',
        transform: 'translateX(-50%)',
        opacity: titleOpacity,
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: '#FF6B6B',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
          margin: 0,
          fontFamily: 'Arial, sans-serif'
        }}>
          Cat vs Dog Chase!
        </h1>
      </div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: `${catX}px`,
        top: `${catY + bounce}px`,
        transform: catFlip,
        fontSize: '80px',
        zIndex: 10
      }}>
        🐱
      </div>
      
      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: `${dogX}px`,
        top: `${dogY + bounce * 0.8}px`,
        transform: dogFlip,
        fontSize: '80px',
        zIndex: 9
      }}>
        🐕
      </div>
      
      {/* Motion lines behind cat */}
      <div style={{
        position: 'absolute',
        left: `${catX - 40}px`,
        top: `${catY + 20 + bounce}px`,
        width: '30px',
        height: '3px',
        background: '#FFD700',
        opacity: 0.7,
        borderRadius: '2px'
      }} />
      
      <div style={{
        position: 'absolute',
        left: `${catX - 35}px`,
        top: `${catY + 30 + bounce}px`,
        width: '25px',
        height: '2px',
        background: '#FFD700',
        opacity: 0.5,
        borderRadius: '2px'
      }} />
      
      {/* Motion lines behind dog */}
      <div style={{
        position: 'absolute',
        left: `${dogX - 35}px`,
        top: `${dogY + 25 + bounce * 0.8}px`,
        width: '25px',
        height: '3px',
        background: '#FF69B4',
        opacity: 0.6,
        borderRadius: '2px'
      }} />
      
      {/* Dust clouds */}
      {frame % 20 < 10 && (
        <div style={{
          position: 'absolute',
          left: `${catX - 20}px`,
          top: `${catY + 60}px`,
          width: '20px',
          height: '20px',
          background: 'rgba(139, 69, 19, 0.3)',
          borderRadius: '50%'
        }} />
      )}
      
      {frame % 25 < 12 && (
        <div style={{
          position: 'absolute',
          left: `${dogX - 15}px`,
          top: `${dogY + 65}px`,
          width: '18px',
          height: '18px',
          background: 'rgba(139, 69, 19, 0.2)',
          borderRadius: '50%'
        }} />
      )}
      
    </div>
  );
};


export default MyVideo;
