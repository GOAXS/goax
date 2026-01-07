import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'remotion';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Animation phases
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  const titleScale = interpolate(frame, [0, 30], [0.8, 1], { extrapolateRight: 'clamp' });
  
  const chartOpacity = interpolate(frame, [60, 90], [0, 1], { extrapolateRight: 'clamp' });
  const chartTranslateY = interpolate(frame, [60, 90], [50, 0], { extrapolateRight: 'clamp' });
  
  const supportLineWidth = interpolate(frame, [120, 180], [0, 300], { extrapolateRight: 'clamp' });
  const resistanceLineWidth = interpolate(frame, [180, 240], [0, 300], { extrapolateRight: 'clamp' });
  
  const priceLineProgress = interpolate(frame, [300, 600], [0, 1], { extrapolateRight: 'clamp' });
  const buySignalOpacity = interpolate(frame, [480, 510], [0, 1], { extrapolateRight: 'clamp' });
  const sellSignalOpacity = interpolate(frame, [720, 750], [0, 1], { extrapolateRight: 'clamp' });
  
  const instructionsOpacity = interpolate(frame, [780, 810], [0, 1], { extrapolateRight: 'clamp' });
  const instructionsTranslateY = interpolate(frame, [780, 810], [30, 0], { extrapolateRight: 'clamp' });

  // Price line path calculation
  const pathPoints = [
    { x: 200, y: 400 },
    { x: 250, y: 350 },
    { x: 300, y: 380 },
    { x: 350, y: 320 }, // Hits resistance
    { x: 400, y: 360 },
    { x: 450, y: 340 },
    { x: 500, y: 380 },
    { x: 550, y: 420 }, // Hits support
    { x: 600, y: 390 },
    { x: 650, y: 360 },
    { x: 700, y: 320 }, // Hits resistance again
  ];

  const createPath = (progress: number) => {
    const totalPoints = pathPoints.length;
    const currentIndex = Math.floor(progress * (totalPoints - 1));
    const segmentProgress = (progress * (totalPoints - 1)) - currentIndex;
    
    let path = `M ${pathPoints[0].x} ${pathPoints[0].y}`;
    
    for (let i = 1; i <= currentIndex; i++) {
      path += ` L ${pathPoints[i].x} ${pathPoints[i].y}`;
    }
    
    if (currentIndex < totalPoints - 1 && segmentProgress > 0) {
      const currentPoint = pathPoints[currentIndex];
      const nextPoint = pathPoints[currentIndex + 1];
      const x = currentPoint.x + (nextPoint.x - currentPoint.x) * segmentProgress;
      const y = currentPoint.y + (nextPoint.y - currentPoint.y) * segmentProgress;
      path += ` L ${x} ${y}`;
    }
    
    return path;
  };

  return (
    <AbsoluteFill>
      {/* Background */}
      <div style={{
        width,
        height,
        background: 'linear-gradient(135deg, #0f0f23, #1a1a3e, #2d1b69)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        
        {/* Animated background particles */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at ${interpolate(frame, [0, 900], [20, 80])}% ${interpolate(frame, [0, 900], [30, 70])}%, rgba(100, 200, 255, 0.1) 0%, transparent 50%)`
        }} />

        {/* Title */}
        <div style={{
          position: 'absolute',
          top: 60,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: titleOpacity,
          transform: `scale(${titleScale})`
        }}>
          <h1 style={{
            fontSize: 48,
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #00d4ff, #ff6b9d)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            fontFamily: 'Arial, sans-serif',
            textShadow: '0 0 30px rgba(0, 212, 255, 0.5)'
          }}>
            Trading Support & Resistance
          </h1>
          <p style={{
            fontSize: 20,
            color: 'rgba(255, 255, 255, 0.8)',
            margin: '10px 0 0 0',
            fontFamily: 'Arial, sans-serif'
          }}>
            Master the fundamentals of technical analysis
          </p>
        </div>

        {/* Chart Container */}
        <div style={{
          position: 'absolute',
          top: 200,
          left: 150,
          right: 150,
          bottom: 150,
          opacity: chartOpacity,
          transform: `translateY(${chartTranslateY}px)`,
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 20,
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          padding: 40
        }}>
          
          {/* Chart Grid */}
          <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map(i => (
              <line
                key={`grid-h-${i}`}
                x1="40"
                y1={80 + i * 80}
                x2="760"
                y2={80 + i * 80}
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="1"
              />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
              <line
                key={`grid-v-${i}`}
                x1={40 + i * 100}
                y1="40"
                x2={40 + i * 100}
                y2="400"
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="1"
              />
            ))}

            {/* Support Line */}
            <line
              x1="200"
              y1="420"
              x2={200 + supportLineWidth}
              y2="420"
              stroke="#00ff88"
              strokeWidth="3"
              strokeDasharray="8,4"
            />
            
            {/* Resistance Line */}
            <line
              x1="200"
              y1="320"
              x2={200 + resistanceLineWidth}
              y2="320"
              stroke="#ff4757"
              strokeWidth="3"
              strokeDasharray="8,4"
            />

            {/* Price Line */}
            <path
              d={createPath(priceLineProgress)}
              stroke="#00d4ff"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                filter: 'drop-shadow(0 0 10px rgba(0, 212, 255, 0.6))'
              }}
            />

            {/* Buy Signal */}
            {buySignalOpacity > 0 && (
              <g opacity={buySignalOpacity}>
                <circle cx="550" cy="420" r="8" fill="#00ff88" />
                <text x="550" y="445" textAnchor="middle" fill="#00ff88" fontSize="14" fontWeight="bold">
                  BUY
                </text>
                <polygon
                  points="550,435 545,425 555,425"
                  fill="#00ff88"
                />
              </g>
            )}

            {/* Sell Signal */}
            {sellSignalOpacity > 0 && (
              <g opacity={sellSignalOpacity}>
                <circle cx="700" cy="320" r="8" fill="#ff4757" />
                <text x="700" y="310" textAnchor="middle" fill="#ff4757" fontSize="14" fontWeight="bold">
                  SELL
                </text>
                <polygon
                  points="700,305 695,315 705,315"
                  fill="#ff4757"
                />
              </g>
            )}
          </svg>

          {/* Labels */}
          <div style={{
            position: 'absolute',
            left: 20,
            top: 305,
            color: '#ff4757',
            fontSize: 14,
            fontWeight: 'bold',
            opacity: resistanceLineWidth > 0 ? 1 : 0
          }}>
            RESISTANCE
          </div>
          
          <div style={{
            position: 'absolute',
            left: 20,
            bottom: 100,
            color: '#00ff88',
            fontSize: 14,
            fontWeight: 'bold',
            opacity: supportLineWidth > 0 ? 1 : 0
          }}>
            SUPPORT
          </div>
        </div>

        {/* Trading Instructions */}
        <div style={{
          position: 'absolute',
          bottom: 40,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: instructionsOpacity,
          transform: `translateY(${instructionsTranslateY}px)`
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(0, 0, 0, 0.6)',
            borderRadius: 15,
            padding: '15px 30px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ fontSize: 18, color: '#00ff88', marginBottom: 5, fontWeight: 'bold' }}>
              📈 BUY at Support
            </div>
            <div style={{ fontSize: 18, color: '#ff4757', fontWeight: 'bold' }}>
              📉 SELL at Resistance
            </div>
          </div>
        </div>

        {/* Floating elements */}
        <div style={{
          position: 'absolute',
          top: interpolate(frame, [0, 900], [100, 150], { extrapolateRight: 'clamp' }),
          left: interpolate(frame, [0, 900], [50, 100], { extrapolateRight: 'clamp' }),
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: 'rgba(0, 212, 255, 0.6)',
          opacity: interpolate(frame, [0, 900], [0.3, 0.8], { extrapolateRight: 'clamp' })
        }} />

        <div style={{
          position: 'absolute',
          top: interpolate(frame, [0, 900], [300, 250], { extrapolateRight: 'clamp' }),
          right: interpolate(frame, [0, 900], [100, 150], { extrapolateRight: 'clamp' }),
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'rgba(255, 107, 157, 0.6)',
          opacity: interpolate(frame, [0, 900], [0.5, 1], { extrapolateRight: 'clamp' })
        }} />

      </div>
    </AbsoluteFill>
  );
};


export default MyVideo;
