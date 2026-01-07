import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

jsx
export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  
  // Animation timings
  const catEnterStart = 0;
  const catEnterEnd = 60;
  const chaseStart = 60;
  const chaseEnd = 300;
  const catchStart = 300;
  const catchEnd = 360;
  const celebrateStart = 360;
  const celebrateEnd = 450;
  
  // Mouse movement (running in circles)
  const mouseX = interpolate(
    frame,
    [chaseStart, chaseEnd],
    [0, Math.PI * 8],
    {extrapolateRight: 'clamp'}
  );
  const mousePositionX = width/2 + Math.cos(mouseX) * 200;
  const mousePositionY = height/2 + Math.sin(mouseX) * 150;
  
  // Cat following mouse with delay
  const catDelay = 15;
  const catX = interpolate(
    Math.max(0, frame - catDelay),
    [chaseStart, chaseEnd],
    [0, Math.PI * 8],
    {extrapolateRight: 'clamp'}
  );
  const catPositionX = width/2 + Math.cos(catX) * 200;
  const catPositionY = height/2 + Math.sin(catX) * 150;
  
  // Cat entrance animation
  const catEntrance = interpolate(
    frame,
    [catEnterStart, catEnterEnd],
    [-200, width/2],
    {extrapolateRight: 'clamp'}
  );
  
  // Catch animation
  const catchDistance = Math.sqrt(
    Math.pow(catPositionX - mousePositionX, 2) + 
    Math.pow(catPositionY - mousePositionY, 2)
  );
  const isCaught = frame >= catchStart || catchDistance < 50;
  
  // Victory celebration
  const celebrationScale = interpolate(
    frame,
    [celebrateStart, celebrateStart + 30, celebrateEnd],
    [1, 1.5, 1],
    {extrapolateRight: 'clamp'}
  );
  
  const celebrationRotation = interpolate(
    frame,
    [celebrateStart, celebrateEnd],
    [0, 720]
  );
  
  // Background animation
  const bgColor1 = interpolate(frame, [0, 450], [120, 200]);
  const bgColor2 = interpolate(frame, [0, 450], [200, 120]);
  
  return (
    <div style={{
      width, 
      height, 
      background: `linear-gradient(45deg, hsl(${bgColor1}, 70%, 60%), hsl(${bgColor2}, 70%, 40%))`,
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        fontSize: 40,
        opacity: 0.3,
        transform: `rotate(${frame * 2}deg)`
      }}>🌟</div>
      <div style={{
        position: 'absolute',
        top: '20%',
        right: '15%',
        fontSize: 30,
        opacity: 0.4,
        transform: `rotate(${-frame * 1.5}deg)`
      }}>✨</div>
      
      {/* Mouse */}
      <div style={{
        position: 'absolute',
        left: frame < catchStart ? mousePositionX : catPositionX + 50,
        top: frame < catchStart ? mousePositionY : catPositionY + 20,
        transform: `translate(-50%, -50%) ${isCaught ? 'scale(0.8)' : 'scale(1)'}`,
        transition: 'all 0.3s ease',
        fontSize: 40,
        filter: `blur(${frame < catchStart ? 0 : 2}px)`,
        opacity: isCaught ? 0.7 : 1
      }}>
        🐭
      </div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: frame < chaseStart ? catEntrance : catPositionX,
        top: frame < chaseStart ? height/2 : catPositionY,
        transform: `translate(-50%, -50%) scale(${frame >= celebrateStart ? celebrationScale : 1}) rotate(${frame >= celebrateStart ? celebrationRotation : 0}deg)`,
        fontSize: 50,
        filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))'
      }}>
        🐱
      </div>
      
      {/* Chase effects */}
      {frame >= chaseStart && frame < catchStart && (
        <>
          <div style={{
            position: 'absolute',
            left: mousePositionX - 30,
            top: mousePositionY + 30,
            fontSize: 20,
            opacity: 0.6,
            animation: 'float 0.5s ease-in-out infinite'
          }}>💨</div>
          <div style={{
            position: 'absolute',
            left: catPositionX - 40,
            top: catPositionY + 40,
            fontSize: 25,
            opacity: 0.7
          }}>💨</div>
        </>
      )}
      
      {/* Catch effect */}
      {isCaught && (
        <div style={{
          position: 'absolute',
          left: catPositionX,
          top: catPositionY - 80,
          transform: 'translate(-50%, -50%)',
          fontSize: interpolate(frame, [catchStart, catchStart + 30], [30, 50]),
          opacity: interpolate(frame, [catchStart, catchEnd], [0, 1])
        }}>
          🎉
        </div>
      )}
      
      {/* Victory text */}
      {frame >= celebrateStart && (
        <div style={{
          position: 'absolute',
          top: '15%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: interpolate(frame, [celebrateStart, celebrateStart + 30], [40, 60]),
          fontWeight: 'bold',
          color: 'white',
          textShadow: '3px 3px 6px rgba(0,0,0,0.5)',
          opacity: interpolate(frame, [celebrateStart, celebrateStart + 20], [0, 1])
        }}>
          CAUGHT! 🏆
        </div>
      )}
      
      {/* Sparkle effects during celebration */}
      {frame >= celebrateStart && (
        <>
          <div style={{
            position: 'absolute',
            left: '20%',
            top: '30%',
            fontSize: 30,
            transform: `rotate(${frame * 10}deg) scale(${Math.sin(frame * 0.2) + 1})`,
            opacity: 0.8
          }}>✨</div>
          <div style={{
            position: 'absolute',
            right: '20%',
            top: '40%',
            fontSize: 35,
            transform: `rotate(${-frame * 8}deg) scale(${Math.cos(frame * 0.15) + 1})`,
            opacity: 0.9
          }}>🌟</div>
          <div style={{
            position: 'absolute',
            left: '30%',
            bottom: '30%',
            fontSize: 25,
            transform: `rotate(${frame * 12}deg)`,
            opacity: 0.7
          }}>✨</div>
        </>
      )}
    </div>
  );
};


export default MyVideo;
