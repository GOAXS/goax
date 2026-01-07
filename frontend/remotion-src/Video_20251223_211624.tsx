import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Cat position (chasing from left to right, then back)
  const catX = interpolate(frame, [0, 225, 450], [100, width - 150, 100], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp'
  });
  
  const catY = interpolate(frame, [0, 112, 225, 337, 450], [height - 200, height - 250, height - 200, height - 150, height - 200]);
  
  // Dog position (running away from cat)
  const dogX = interpolate(frame, [0, 225, 450], [200, width - 50, 200], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp'
  });
  
  const dogY = interpolate(frame, [0, 112, 225, 337, 450], [height - 180, height - 230, height - 180, height - 130, height - 180]);
  
  // Cat tail wag
  const tailRotation = interpolate(frame % 20, [0, 10, 20], [-20, 20, -20]);
  
  // Dog ears flop
  const earFlop = interpolate(frame % 15, [0, 7, 15], [0, -10, 0]);
  
  // Background elements movement
  const cloudX = interpolate(frame, [0, 450], [width + 100, -200]);
  const grassSway = interpolate(frame % 30, [0, 15, 30], [-2, 2, -2]);
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Sun */}
      <div style={{
        position: 'absolute',
        top: 50,
        right: 80,
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: '#FFD700',
        boxShadow: '0 0 30px rgba(255, 215, 0, 0.5)'
      }} />
      
      {/* Clouds */}
      <div style={{
        position: 'absolute',
        top: 100,
        left: cloudX,
        width: 120,
        height: 60,
        background: 'white',
        borderRadius: '50px',
        opacity: 0.8
      }} />
      
      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 300,
        background: 'linear-gradient(180deg, #90EE90 0%, #228B22 100%)'
      }} />
      
      {/* Grass */}
      {[...Array(20)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          bottom: 250,
          left: i * 60 + (i % 3) * 20,
          width: 6,
          height: 40,
          background: '#228B22',
          borderRadius: '3px',
          transform: `rotate(${grassSway + (i % 2) * 5}deg)`,
          transformOrigin: 'bottom'
        }} />
      ))}
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        top: catY,
        transform: 'translateX(-50%)'
      }}>
        {/* Cat body */}
        <div style={{
          width: 60,
          height: 40,
          background: '#FF6B35',
          borderRadius: '20px',
          position: 'relative'
        }}>
          {/* Cat head */}
          <div style={{
            position: 'absolute',
            top: -25,
            left: 10,
            width: 40,
            height: 35,
            background: '#FF6B35',
            borderRadius: '50%'
          }}>
            {/* Cat ears */}
            <div style={{
              position: 'absolute',
              top: -8,
              left: 5,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #FF6B35'
            }} />
            <div style={{
              position: 'absolute',
              top: -8,
              right: 5,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #FF6B35'
            }} />
            {/* Cat eyes */}
            <div style={{
              position: 'absolute',
              top: 10,
              left: 8,
              width: 6,
              height: 6,
              background: '#000',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              top: 10,
              right: 8,
              width: 6,
              height: 6,
              background: '#000',
              borderRadius: '50%'
            }} />
          </div>
          
          {/* Cat tail */}
          <div style={{
            position: 'absolute',
            top: 5,
            right: -20,
            width: 4,
            height: 30,
            background: '#FF6B35',
            borderRadius: '2px',
            transform: `rotate(${tailRotation}deg)`,
            transformOrigin: 'top'
          }} />
          
          {/* Cat legs */}
          <div style={{
            position: 'absolute',
            bottom: -15,
            left: 10,
            width: 8,
            height: 15,
            background: '#FF6B35',
            borderRadius: '4px'
          }} />
          <div style={{
            position: 'absolute',
            bottom: -15,
            right: 10,
            width: 8,
            height: 15,
            background: '#FF6B35',
            borderRadius: '4px'
          }} />
        </div>
      </div>
      
      {/* Dog */}
      <div style={{
        position: 'absolute',
        left: dogX,
        top: dogY,
        transform: 'translateX(-50%)'
      }}>
        {/* Dog body */}
        <div style={{
          width: 70,
          height: 45,
          background: '#8B4513',
          borderRadius: '25px',
          position: 'relative'
        }}>
          {/* Dog head */}
          <div style={{
            position: 'absolute',
            top: -30,
            left: 15,
            width: 40,
            height: 40,
            background: '#8B4513',
            borderRadius: '50%'
          }}>
            {/* Dog ears */}
            <div style={{
              position: 'absolute',
              top: 5,
              left: -8,
              width: 15,
              height: 25,
              background: '#654321',
              borderRadius: '50%',
              transform: `rotate(${earFlop - 20}deg)`,
              transformOrigin: 'top'
            }} />
            <div style={{
              position: 'absolute',
              top: 5,
              right: -8,
              width: 15,
              height: 25,
              background: '#654321',
              borderRadius: '50%',
              transform: `rotate(${-earFlop + 20}deg)`,
              transformOrigin: 'top'
            }} />
            
            {/* Dog eyes */}
            <div style={{
              position: 'absolute',
              top: 12,
              left: 8,
              width: 6,
              height: 6,
              background: '#000',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              top: 12,
              right: 8,
              width: 6,
              height: 6,
              background: '#000',
              borderRadius: '50%'
            }} />
            
            {/* Dog nose */}
            <div style={{
              position: 'absolute',
              bottom: 8,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 4,
              height: 4,
              background: '#000',
              borderRadius: '50%'
            }} />
          </div>
          
          {/* Dog tail */}
          <div style={{
            position: 'absolute',
            top: 10,
            right: -25,
            width: 6,
            height: 25,
            background: '#8B4513',
            borderRadius: '3px',
            transform: 'rotate(45deg)',
            transformOrigin: 'top'
          }} />
          
          {/* Dog legs */}
          <div style={{
            position: 'absolute',
            bottom: -18,
            left: 15,
            width: 10,
            height: 18,
            background: '#8B4513',
            borderRadius: '5px'
          }} />
          <div style={{
            position: 'absolute',
            bottom: -18,
            right: 15,
            width: 10,
            height: 18,
            background: '#8B4513',
            borderRadius: '5px'
          }} />
        </div>
      </div>
      
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 80,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
        textShadow: '3px 3px 6px rgba(0,0,0,0.5)',
        fontFamily: 'Arial, sans-serif',
        textAlign: 'center'
      }}>
        Cat Chases Dog!
      </div>
    </div>
  );
};


export default MyVideo;
