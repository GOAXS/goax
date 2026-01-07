import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

jsx
export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  
  // Animation phases
  const mouseRunProgress = interpolate(frame, [0, 200], [0, 1], { extrapolateRight: "clamp" });
  const catChaseProgress = interpolate(frame, [30, 230], [0, 1], { extrapolateRight: "clamp" });
  const catchProgress = interpolate(frame, [350, 400], [0, 1], { extrapolateRight: "clamp" });
  const celebrationProgress = interpolate(frame, [400, 450], [0, 1], { extrapolateRight: "clamp" });
  
  // Spring animations
  const mouseSpring = spring({
    frame,
    fps: 30,
    config: { damping: 200, stiffness: 100, mass: 1 }
  });
  
  const catPounce = spring({
    frame: frame - 350,
    fps: 30,
    config: { damping: 10, stiffness: 200 }
  });
  
  // Positions
  const mouseX = interpolate(mouseRunProgress, [0, 1], [100, width - 150]);
  const mouseY = height / 2 + Math.sin(frame * 0.3) * 20;
  
  const catX = interpolate(catChaseProgress, [0, 1], [-100, width - 200]);
  const catY = height / 2 + Math.sin(frame * 0.4) * 15;
  
  // Catch effect
  const isCaught = frame > 350;
  const finalMouseX = isCaught ? catX + 80 : mouseX;
  const finalMouseY = isCaught ? catY : mouseY;
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Background elements */}
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        background: `radial-gradient(circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.1) 0%, transparent 70%)`,
      }} />
      
      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: '200px',
        background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
        borderRadius: '50% 50% 0 0'
      }} />
      
      {/* Mouse */}
      <div style={{
        position: 'absolute',
        left: finalMouseX,
        top: finalMouseY,
        transform: `scale(${1 + mouseSpring * 0.2}) rotate(${isCaught ? 45 : 0}deg)`,
        transition: 'all 0.3s ease'
      }}>
        <div style={{
          width: '60px',
          height: '40px',
          background: '#888',
          borderRadius: '20px',
          position: 'relative',
          filter: `brightness(${isCaught ? 0.7 : 1})`,
          transform: `scaleX(${mouseRunProgress > 0 ? -1 : 1})`
        }}>
          {/* Mouse ears */}
          <div style={{
            position: 'absolute',
            top: '-10px',
            left: '5px',
            width: '15px',
            height: '15px',
            background: '#888',
            borderRadius: '50%'
          }} />
          <div style={{
            position: 'absolute',
            top: '-10px',
            right: '5px',
            width: '15px',
            height: '15px',
            background: '#888',
            borderRadius: '50%'
          }} />
          {/* Mouse tail */}
          <div style={{
            position: 'absolute',
            right: '-30px',
            top: '15px',
            width: '35px',
            height: '3px',
            background: '#666',
            borderRadius: '3px',
            transform: `rotate(${Math.sin(frame * 0.5) * 20}deg)`,
            transformOrigin: 'left center'
          }} />
        </div>
      </div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: catX,
        top: catY,
        transform: `scale(${1.5 + catPounce * 0.5}) rotate(${catPounce > 0.8 ? -10 : 0}deg)`,
      }}>
        <div style={{
          width: '80px',
          height: '50px',
          background: '#ff6b35',
          borderRadius: '25px',
          position: 'relative'
        }}>
          {/* Cat ears */}
          <div style={{
            position: 'absolute',
            top: '-15px',
            left: '10px',
            width: '0',
            height: '0',
            borderLeft: '10px solid transparent',
            borderRight: '10px solid transparent',
            borderBottom: '20px solid #ff6b35'
          }} />
          <div style={{
            position: 'absolute',
            top: '-15px',
            right: '10px',
            width: '0',
            height: '0',
            borderLeft: '10px solid transparent',
            borderRight: '10px solid transparent',
            borderBottom: '20px solid #ff6b35'
          }} />
          {/* Cat eyes */}
          <div style={{
            position: 'absolute',
            top: '15px',
            left: '15px',
            width: '8px',
            height: '8px',
            background: '#fff',
            borderRadius: '50%'
          }} />
          <div style={{
            position: 'absolute',
            top: '15px',
            right: '15px',
            width: '8px',
            height: '8px',
            background: '#fff',
            borderRadius: '50%'
          }} />
          {/* Cat tail */}
          <div style={{
            position: 'absolute',
            right: '-40px',
            top: '10px',
            width: '50px',
            height: '8px',
            background: '#ff6b35',
            borderRadius: '8px',
            transform: `rotate(${Math.sin(frame * 0.6) * 30 + (catPounce * 45)}deg)`,
            transformOrigin: 'left center'
          }} />
        </div>
      </div>
      
      {/* Catch effect */}
      {isCaught && (
        <div style={{
          position: 'absolute',
          left: catX + 40,
          top: catY - 20,
          transform: `scale(${catchProgress * 2})`,
          opacity: 1 - catchProgress
        }}>
          <div style={{
            fontSize: '60px',
            color: '#fff',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>💥</div>
        </div>
      )}
      
      {/* Success message */}
      {celebrationProgress > 0 && (
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: `translateX(-50%) scale(${celebrationProgress})`,
          textAlign: 'center'
        }}>
          <h1 style={{
            fontSize: '80px',
            color: '#fff',
            textShadow: '4px 4px 8px rgba(0,0,0,0.7)',
            margin: 0,
            fontFamily: 'Arial, sans-serif',
            fontWeight: 'bold'
          }}>CAUGHT!</h1>
        </div>
      )}
      
      {/* Floating particles */}
      {Array.from({length: 5}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${20 + i * 15}%`,
            top: `${30 + Math.sin(frame * 0.1 + i) * 20}%`,
            width: '10px',
            height: '10px',
            background: 'rgba(255,255,255,0.6)',
            borderRadius: '50%',
            transform: `translateY(${Math.sin(frame * 0.05 + i * 2) * 50}px)`,
            opacity: 0.7
          }}
        />
      ))}
    </div>
  );
};


export default MyVideo;
