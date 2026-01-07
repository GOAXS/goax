import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  
  // Animation phases
  const mouseRunPhase = interpolate(frame, [0, 150], [0, 1], { extrapolateRight: 'clamp' });
  const catChasePhase = interpolate(frame, [30, 180], [0, 1], { extrapolateRight: 'clamp' });
  const catchPhase = interpolate(frame, [350, 400], [0, 1], { extrapolateRight: 'clamp' });
  const celebrationPhase = interpolate(frame, [400, 450], [0, 1], { extrapolateRight: 'clamp' });
  
  // Mouse position - zigzag running pattern
  const mouseX = interpolate(
    frame,
    [0, 100, 200, 300, 380],
    [width * 0.2, width * 0.8, width * 0.3, width * 0.7, width * 0.5],
    { extrapolateRight: 'clamp' }
  );
  const mouseY = interpolate(
    frame,
    [0, 100, 200, 300, 380],
    [height * 0.7, height * 0.3, height * 0.6, height * 0.4, height * 0.5],
    { extrapolateRight: 'clamp' }
  );
  
  // Cat position - following mouse with slight delay
  const catX = interpolate(
    frame,
    [30, 130, 230, 330, 380],
    [width * 0.1, width * 0.7, width * 0.2, width * 0.6, width * 0.45],
    { extrapolateRight: 'clamp' }
  );
  const catY = interpolate(
    frame,
    [30, 130, 230, 330, 380],
    [height * 0.8, height * 0.4, height * 0.7, height * 0.5, height * 0.55],
    { extrapolateRight: 'clamp' }
  );
  
  // Spring animations for catch moment
  const catchSpring = spring({
    frame: frame - 380,
    fps: 30,
    config: { damping: 10, stiffness: 160, mass: 0.6 }
  });
  
  // Mouse panic animation
  const mousePanic = Math.sin(frame * 0.8) * 10;
  const mouseScale = interpolate(frame, [350, 400], [1, 0.3], { extrapolateRight: 'clamp' });
  
  // Cat celebration bounce
  const catBounce = spring({
    frame: frame - 400,
    fps: 30,
    config: { damping: 8, stiffness: 200 }
  }) * 30;
  
  // Background elements
  const grassSway = Math.sin(frame * 0.1) * 5;
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(to bottom, #87CEEB 0%, #98FB98 60%, #228B22 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Grass background */}
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            bottom: 0,
            left: `${i * 15}%`,
            width: '20%',
            height: '25%',
            background: 'linear-gradient(to top, #228B22, #32CD32)',
            clipPath: 'polygon(20% 100%, 40% 80%, 50% 100%, 60% 70%, 80% 100%)',
            transform: `translateX(${grassSway + i * 2}px)`,
            opacity: 0.8
          }}
        />
      ))}
      
      {/* Clouds */}
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: `${10 + i * 15}%`,
            left: `${20 + i * 30}%`,
            width: '120px',
            height: '60px',
            background: 'white',
            borderRadius: '50px',
            opacity: 0.8,
            transform: `translateX(${-frame * 0.5 + i * 100}px)`,
            filter: 'blur(1px)'
          }}
        />
      ))}
      
      {/* Mouse */}
      <div style={{
        position: 'absolute',
        left: mouseX + (frame > 350 ? mousePanic : 0),
        top: mouseY,
        transform: `translate(-50%, -50%) scale(${mouseScale}) ${frame > 380 ? 'rotate(45deg)' : ''}`,
        transition: 'all 0.1s ease',
        zIndex: 2
      }}>
        {/* Mouse body */}
        <div style={{
          width: '60px',
          height: '40px',
          background: '#D3D3D3',
          borderRadius: '50% 20% 50% 80%',
          position: 'relative',
          filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))'
        }}>
          {/* Mouse ear */}
          <div style={{
            position: 'absolute',
            top: '5px',
            right: '5px',
            width: '15px',
            height: '15px',
            background: '#FFB6C1',
            borderRadius: '50%',
            border: '2px solid #D3D3D3'
          }} />
          
          {/* Mouse eye */}
          <div style={{
            position: 'absolute',
            top: '12px',
            right: '15px',
            width: '8px',
            height: '8px',
            background: frame > 350 ? '#FF0000' : '#000',
            borderRadius: '50%'
          }} />
          
          {/* Mouse tail */}
          <div style={{
            position: 'absolute',
            left: '-30px',
            top: '15px',
            width: '35px',
            height: '3px',
            background: '#D3D3D3',
            borderRadius: '5px',
            transformOrigin: 'right center',
            transform: `rotate(${Math.sin(frame * 0.3) * 20}deg)`
          }} />
        </div>
      </div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        top: catY - (frame > 400 ? catBounce : 0),
        transform: 'translate(-50%, -50%)',
        zIndex: 3
      }}>
        {/* Cat body */}
        <div style={{
          width: '80px',
          height: '50px',
          background: '#FF8C00',
          borderRadius: '40% 60% 40% 60%',
          position: 'relative',
          filter: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.4))'
        }}>
          {/* Cat stripes */}
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: `${15 + i * 8}px`,
                left: '10px',
                width: '60px',
                height: '3px',
                background: '#D2691E',
                borderRadius: '2px'
              }}
            />
          ))}
          
          {/* Cat head */}
          <div style={{
            position: 'absolute',
            right: '-20px',
            top: '-10px',
            width: '60px',
            height: '55px',
            background: '#FF8C00',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Cat ears */}
            <div style={{
              position: 'absolute',
              top: '5px',
              left: '10px',
              width: '0',
              height: '0',
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #FF8C00'
            }} />
            <div style={{
              position: 'absolute',
              top: '5px',
              right: '10px',
              width: '0',
              height: '0',
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #FF8C00'
            }} />
            
            {/* Cat eyes */}
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '15px',
              width: '8px',
              height: '12px',
              background: frame > 380 ? '#32CD32' : '#FFFF00',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              top: '20px',
              right: '15px',
              width: '8px',
              height: '12px',
              background: frame > 380 ? '#32CD32' : '#FFFF00',
              borderRadius: '50%'
            }} />
            
            {/* Cat nose */}
            <div style={{
              position: 'absolute',
              top: '30px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '6px',
              height: '4px',
              background: '#FF1493',
              borderRadius: '50%'
            }} />
            
            {/* Cat whiskers */}
            {[-1, 1].map((side) => (
              <div key={side} style={{
                position: 'absolute',
                top: '32px',
                [side > 0 ? 'right' : 'left']: '5px',
                width: '20px',
                height: '1px',
                background: '#000',
                transformOrigin: side > 0 ? 'right' : 'left',
                transform: `rotate(${side * 15}deg)`
              }} />
            ))}
          </div>
          
          {/* Cat tail */}
          <div style={{
            position: 'absolute',
            left: '-25px',
            top: '10px',
            width: '30px',
            height: '8px',
            background: '#FF8C00',
            borderRadius: '10px',
            transformOrigin: 'right center',
            transform: `rotate(${Math.sin((frame + 50) * 0.2) * 30 + (frame > 400 ? 45 : 0)}deg)`
          }} />
        </div>
      </div>
      
      {/* Paw prints trail */}
      {frame > 100 && [...Array(6)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: interpolate(frame - i * 20, [100, 300], [width * 0.05, width * 0.6], { extrapolateRight: 'clamp' }),
            top: interpolate(frame - i * 20, [100, 300], [height * 0.85,

export default MyVideo;
