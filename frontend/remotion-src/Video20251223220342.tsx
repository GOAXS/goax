import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Animation values
  const dogX = interpolate(frame, [0, 450], [100, width - 100], { extrapolateRight: 'clamp' });
  const catX = interpolate(frame, [0, 450], [200, width - 50], { extrapolateRight: 'clamp' });
  
  const dogY = interpolate(frame, [0, 225, 450], [height - 200, height - 300, height - 200]);
  const catY = interpolate(frame, [0, 225, 450], [height - 180, height - 280, height - 180]);
  
  const dogRotation = interpolate(frame, [0, 450], [0, 720]);
  const catRotation = interpolate(frame, [0, 450], [0, -360]);
  
  // Background elements animation
  const cloudX1 = interpolate(frame, [0, 450], [-100, width + 100]);
  const cloudX2 = interpolate(frame, [0, 450], [-200, width + 200]);
  
  const grassWave = Math.sin(frame * 0.1) * 5;
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 60%, #90EE90 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Clouds */}
      <div style={{
        position: 'absolute',
        left: cloudX1,
        top: 100,
        fontSize: 60,
        transform: 'rotate(10deg)'
      }}>☁️</div>
      
      <div style={{
        position: 'absolute',
        left: cloudX2,
        top: 180,
        fontSize: 40,
        transform: 'rotate(-5deg)'
      }}>☁️</div>
      
      {/* Ground with grass effect */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 150,
        background: '#228B22',
        transform: `translateY(${grassWave}px)`
      }} />
      
      {/* Grass decoration */}
      <div style={{
        position: 'absolute',
        bottom: 120,
        left: '20%',
        fontSize: 30,
        transform: `rotate(${frame * 2}deg)`
      }}>🌿</div>
      
      <div style={{
        position: 'absolute',
        bottom: 130,
        right: '30%',
        fontSize: 25,
        transform: `rotate(${-frame * 1.5}deg)`
      }}>🌿</div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        top: catY,
        fontSize: 60,
        transform: `rotate(${catRotation}deg) scaleX(-1)`,
        filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))',
        zIndex: 2
      }}>🐱</div>
      
      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: dogX,
        top: dogY,
        fontSize: 80,
        transform: `rotate(${dogRotation}deg)`,
        filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))',
        zIndex: 1
      }}>🐶</div>
      
      {/* Motion lines behind dog */}
      <div style={{
        position: 'absolute',
        left: dogX - 50,
        top: dogY + 20,
        fontSize: 30,
        opacity: interpolate(frame, [60, 450], [0, 0.8]),
        color: '#666'
      }}>💨</div>
      
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 50,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 48,
        fontWeight: 'bold',
        color: '#FF6B35',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
        opacity: interpolate(frame, [0, 60, 390, 450], [0, 1, 1, 0])
      }}>Dog Chases Cat!</div>
      
      {/* Paw prints */}
      <div style={{
        position: 'absolute',
        left: interpolate(dogX, [100, width-100], [80, width-120]),
        top: dogY + 60,
        fontSize: 20,
        opacity: 0.6,
        transform: 'rotate(15deg)'
      }}>🐾</div>
      
      <div style={{
        position: 'absolute',
        left: interpolate(dogX, [100, width-100], [60, width-140]),
        top: dogY + 80,
        fontSize: 20,
        opacity: 0.4,
        transform: 'rotate(-10deg)'
      }}>🐾</div>
      
    </div>
  );
};


export default MyVideo;
