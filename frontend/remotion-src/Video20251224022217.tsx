import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'remotion';
import { useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  
  // Title animation
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const titleY = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 100 }
  }) * -50 + 50;
  
  // Chart container animation
  const chartScale = spring({
    frame: frame - 60,
    fps,
    config: { damping: 12, stiffness: 80 }
  });
  
  // Support line animation
  const supportLineWidth = interpolate(frame, [90, 150], [0, 100], { extrapolateRight: 'clamp' });
  const supportLabelOpacity = interpolate(frame, [140, 170], [0, 1]);
  
  // Resistance line animation
  const resistanceLineWidth = interpolate(frame, [180, 240], [0, 100], { extrapolateRight: 'clamp' });
  const resistanceLabelOpacity = interpolate(frame, [230, 260], [0, 1]);
  
  // Price line animation
  const priceLineProgress = interpolate(frame, [270, 450], [0, 1]);
  
  // Bounce effects
  const supportBounce1 = interpolate(frame, [350, 380], [0, 1], { extrapolateRight: 'clamp' });
  const supportBounce2 = interpolate(frame, [500, 530], [0, 1], { extrapolateRight: 'clamp' });
  const resistanceBounce = interpolate(frame, [650, 680], [0, 1], { extrapolateRight: 'clamp' });
  
  // Educational text animations
  const explanation1Opacity = interpolate(frame, [720, 750], [0, 1]);
  const explanation2Opacity = interpolate(frame, [780, 810], [0, 1]);
  const explanation3Opacity = interpolate(frame, [840, 870], [0, 1]);
  
  // Price path points
  const pathPoints = [
    { x: 10, y: 75 },
    { x: 20, y: 70 },
    { x: 30, y: 85 }, // bounce off support
    { x: 40, y: 60 },
    { x: 50, y: 40 },
    { x: 60, y: 25 }, // hit resistance
    { x: 70, y: 45 },
    { x: 80, y: 80 }, // bounce off support again
    { x: 90, y: 55 }
  ];
  
  const createPath = (progress: number) => {
    const totalPoints = pathPoints.length;
    const currentPointIndex = Math.floor(progress * (totalPoints - 1));
    const segmentProgress = (progress * (totalPoints - 1)) % 1;
    
    let path = `M ${pathPoints[0].x} ${pathPoints[0].y}`;
    
    for (let i = 1; i <= Math.min(currentPointIndex + 1, totalPoints - 1); i++) {
      if (i <= currentPointIndex) {
        path += ` L ${pathPoints[i].x} ${pathPoints[i].y}`;
      } else {
        const prevPoint = pathPoints[i - 1];
        const currPoint = pathPoints[i];
        const x = prevPoint.x + (currPoint.x - prevPoint.x) * segmentProgress;
        const y = prevPoint.y + (currPoint.y - prevPoint.y) * segmentProgress;
        path += ` L ${x} ${y}`;
      }
    }
    
    return path;
  };

  return (
    <AbsoluteFill>
      {/* Background */}
      <div style={{
        width,
        height,
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        position: 'relative'
      }}>
        
        {/* Grid overlay */}
        <AbsoluteFill>
          <svg width={width} height={height} style={{ opacity: 0.1 }}>
            {Array.from({ length: 20 }).map((_, i) => (
              <g key={i}>
                <line
                  x1={0}
                  y1={(i + 1) * (height / 20)}
                  x2={width}
                  y2={(i + 1) * (height / 20)}
                  stroke="#64748b"
                  strokeWidth={1}
                />
                <line
                  x1={(i + 1) * (width / 20)}
                  y1={0}
                  x2={(i + 1) * (width / 20)}
                  y2={height}
                  stroke="#64748b"
                  strokeWidth={1}
                />
              </g>
            ))}
          </svg>
        </AbsoluteFill>

        {/* Title */}
        <div style={{
          position: 'absolute',
          top: titleY,
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: titleOpacity
        }}>
          <h1 style={{
            fontSize: 64,
            fontWeight: 800,
            background: 'linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            margin: 0,
            textAlign: 'center',
            fontFamily: 'Arial, sans-serif'
          }}>
            Support & Resistance Trading
          </h1>
        </div>

        {/* Chart Container */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${chartScale})`,
          width: 800,
          height: 500,
          opacity: chartScale > 0 ? 1 : 0
        }}>
          
          {/* Chart Background */}
          <div style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(51, 65, 85, 0.6))',
            borderRadius: 20,
            border: '2px solid rgba(100, 116, 139, 0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            
            {/* Support Line */}
            <div style={{
              position: 'absolute',
              bottom: '15%',
              left: '10%',
              width: `${supportLineWidth}%`,
              height: 4,
              background: 'linear-gradient(90deg, #10b981, #34d399)',
              borderRadius: 2,
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.5)'
            }} />
            
            {/* Support Label */}
            <div style={{
              position: 'absolute',
              bottom: '8%',
              left: '10%',
              opacity: supportLabelOpacity,
              background: 'rgba(16, 185, 129, 0.9)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 18,
              fontWeight: 600,
              fontFamily: 'Arial, sans-serif'
            }}>
              Support Level
            </div>
            
            {/* Resistance Line */}
            <div style={{
              position: 'absolute',
              top: '15%',
              left: '10%',
              width: `${resistanceLineWidth}%`,
              height: 4,
              background: 'linear-gradient(90deg, #ef4444, #f87171)',
              borderRadius: 2,
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)'
            }} />
            
            {/* Resistance Label */}
            <div style={{
              position: 'absolute',
              top: '8%',
              left: '10%',
              opacity: resistanceLabelOpacity,
              background: 'rgba(239, 68, 68, 0.9)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 18,
              fontWeight: 600,
              fontFamily: 'Arial, sans-serif'
            }}>
              Resistance Level
            </div>
            
            {/* Price Chart */}
            <svg style={{
              position: 'absolute',
              top: '10%',
              left: '10%',
              width: '80%',
              height: '80%'
            }}>
              {/* Price Line */}
              <path
                d={createPath(priceLineProgress)}
                stroke="url(#priceGradient)"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: 'drop-shadow(0 0 10px rgba(96, 165, 250, 0.6))'
                }}
              />
              
              {/* Bounce indicators */}
              {supportBounce1 > 0 && (
                <circle
                  cx={30}
                  cy={85}
                  r={8 * supportBounce1}
                  fill="rgba(16, 185, 129, 0.6)"
                  stroke="#10b981"
                  strokeWidth={2}
                />
              )}
              
              {supportBounce2 > 0 && (
                <circle
                  cx={80}
                  cy={80}
                  r={8 * supportBounce2}
                  fill="rgba(16, 185, 129, 0.6)"
                  stroke="#10b981"
                  strokeWidth={2}
                />
              )}
              
              {resistanceBounce > 0 && (
                <circle
                  cx={60}
                  cy={25}
                  r={8 * resistanceBounce}
                  fill="rgba(239, 68, 68, 0.6)"
                  stroke="#ef4444"
                  strokeWidth={2}
                />
              )}
              
              <defs>
                <linearGradient id="priceGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="50%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#f472b6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Educational Text */}
        <div style={{
          position: 'absolute',
          bottom: 100,
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          color: 'white',
          fontFamily: 'Arial, sans-serif',
          fontSize: 24,
          fontWeight: 500
        }}>
          <div style={{ opacity: explanation1Opacity, marginBottom: 10 }}>
            📈 Support: Price level where buying pressure prevents further decline
          </div>
          <div style={{ opacity: explanation2Opacity, marginBottom: 10 }}>
            📉 Resistance: Price level where selling pressure prevents further rise
          </div>
          <div style={{ opacity: explanation3Opacity }}>
            💡 Trade the bounces: Buy at support, sell at resistance
          </div>
        </div>

        {/* Floating particles */}
        {Array.from({ length: 15 }).map((_, i) => {
          const particleY = interpolate(
            (frame + i * 20) % 200,
            [0, 200],
            [height + 20, -20]
          );
          const particleX = 50 + Math.sin((frame + i * 50) / 30) * 30;
          
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${particleX + i * 120}px`,
                top: particleY,
                width: 4,
                height: 4,
                background: `rgba(${100 + i * 10}, ${165 + i * 5}, 250, 0.6)`,
                borderRadius: '50%',
                boxShadow: '0 0 10px rgba(96, 165, 250, 0.4)'
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};


export default MyVideo;
