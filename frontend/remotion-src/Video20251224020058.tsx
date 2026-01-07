import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  
  // Animation sequences
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  const titleY = interpolate(frame, [0, 30], [50, 0], {extrapolateRight: 'clamp'});
  
  const chartScale = interpolate(frame, [60, 120], [0, 1], {extrapolateRight: 'clamp'});
  const chartOpacity = interpolate(frame, [60, 90], [0, 1], {extrapolateRight: 'clamp'});
  
  // Support/Resistance lines animation
  const supportLineWidth = interpolate(frame, [150, 210], [0, 400], {extrapolateRight: 'clamp'});
  const resistanceLineWidth = interpolate(frame, [180, 240], [0, 400], {extrapolateRight: 'clamp'});
  
  // Price action animation
  const pricePathLength = interpolate(frame, [270, 450], [0, 1], {extrapolateRight: 'clamp'});
  
  // Trade entry points
  const entry1Opacity = interpolate(frame, [480, 510], [0, 1], {extrapolateRight: 'clamp'});
  const entry1Scale = interpolate(frame, [480, 510], [0.5, 1], {extrapolateRight: 'clamp'});
  
  const entry2Opacity = interpolate(frame, [540, 570], [0, 1], {extrapolateRight: 'clamp'});
  const entry2Scale = interpolate(frame, [540, 570], [0.5, 1], {extrapolateRight: 'clamp'});
  
  // Labels animation
  const labelsOpacity = interpolate(frame, [600, 660], [0, 1], {extrapolateRight: 'clamp'});
  const labelsY = interpolate(frame, [600, 660], [20, 0], {extrapolateRight: 'clamp'});
  
  // Final call-to-action
  const ctaOpacity = interpolate(frame, [720, 780], [0, 1], {extrapolateRight: 'clamp'});
  const ctaScale = interpolate(frame, [720, 780], [0.8, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      {/* Background */}
      <div style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #0c1426 0%, #1a2332 50%, #0f1419 100%)',
        position: 'relative'
      }}>
        
        {/* Animated background particles */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at ${interpolate(frame, [0, 900], [20, 80])}% ${interpolate(frame, [0, 900], [30, 70])}%, rgba(103, 126, 234, 0.1) 0%, transparent 50%)`
        }} />
        
        {/* Title Section */}
        <div style={{
          position: 'absolute',
          top: 80,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `translateY(${titleY}px)`,
          opacity: titleOpacity
        }}>
          <h1 style={{
            fontSize: 64,
            fontWeight: 800,
            color: '#ffffff',
            margin: 0,
            textShadow: '0 4px 20px rgba(103, 126, 234, 0.4)',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Trading Support & Resistance
          </h1>
          <p style={{
            fontSize: 24,
            color: '#94a3b8',
            margin: '20px 0 0 0',
            fontWeight: 400
          }}>
            Master the art of level trading
          </p>
        </div>

        {/* Chart Container */}
        <div style={{
          position: 'absolute',
          top: 220,
          left: '50%',
          transform: `translateX(-50%) scale(${chartScale})`,
          opacity: chartOpacity,
          width: 800,
          height: 400,
          background: 'rgba(15, 20, 25, 0.8)',
          borderRadius: 20,
          border: '2px solid rgba(103, 126, 234, 0.3)',
          backdropFilter: 'blur(10px)',
          padding: 40
        }}>
          
          {/* Chart Grid */}
          <svg width="720" height="320" style={{position: 'absolute', top: 40, left: 40}}>
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map(i => (
              <line
                key={`grid-h-${i}`}
                x1="0"
                y1={i * 80}
                x2="720"
                y2={i * 80}
                stroke="rgba(148, 163, 184, 0.1)"
                strokeWidth="1"
              />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <line
                key={`grid-v-${i}`}
                x1={i * 90}
                y1="0"
                x2={i * 90}
                y2="320"
                stroke="rgba(148, 163, 184, 0.1)"
                strokeWidth="1"
              />
            ))}
            
            {/* Resistance Line */}
            <line
              x1="0"
              y1="80"
              x2={resistanceLineWidth}
              y2="80"
              stroke="#ef4444"
              strokeWidth="3"
              strokeDasharray="5,5"
            />
            
            {/* Support Line */}
            <line
              x1="0"
              y1="240"
              x2={supportLineWidth}
              y2="240"
              stroke="#22c55e"
              strokeWidth="3"
              strokeDasharray="5,5"
            />
            
            {/* Price Path */}
            <path
              d="M50,200 Q150,120 200,160 Q300,100 350,140 Q450,200 500,180 Q600,120 650,160"
              fill="none"
              stroke="#667eea"
              strokeWidth="4"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - pricePathLength}
              style={{
                filter: 'drop-shadow(0 0 10px rgba(103, 126, 234, 0.6))'
              }}
            />
            
            {/* Trade Entry Points */}
            <circle
              cx="200"
              cy="160"
              r="8"
              fill="#22c55e"
              opacity={entry1Opacity}
              transform={`scale(${entry1Scale})`}
              style={{transformOrigin: '200px 160px'}}
            />
            <circle
              cx="500"
              cy="180"
              r="8"
              fill="#22c55e"
              opacity={entry2Opacity}
              transform={`scale(${entry2Scale})`}
              style={{transformOrigin: '500px 180px'}}
            />
          </svg>
          
          {/* Labels */}
          <div style={{
            position: 'absolute',
            top: 50,
            right: 60,
            opacity: labelsOpacity,
            transform: `translateY(${labelsY}px)`
          }}>
            <div style={{
              background: 'rgba(239, 68, 68, 0.2)',
              color: '#ef4444',
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 10,
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}>
              RESISTANCE
            </div>
            <div style={{
              background: 'rgba(34, 197, 94, 0.2)',
              color: '#22c55e',
              padding: '8px 16px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              border: '1px solid rgba(34, 197, 94, 0.3)'
            }}>
              SUPPORT
            </div>
          </div>
        </div>

        {/* Trade Instructions */}
        <div style={{
          position: 'absolute',
          bottom: 120,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: ctaOpacity,
          transform: `scale(${ctaScale})`
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(103, 126, 234, 0.2), rgba(118, 75, 162, 0.2))',
            borderRadius: 16,
            padding: '20px 40px',
            margin: '0 auto',
            maxWidth: 600,
            border: '2px solid rgba(103, 126, 234, 0.3)',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{
              fontSize: 28,
              color: '#ffffff',
              margin: 0,
              fontWeight: 700
            }}>
              BUY at Support • SELL at Resistance
            </h3>
            <p style={{
              fontSize: 18,
              color: '#94a3b8',
              margin: '10px 0 0 0'
            }}>
              Wait for confirmation before entering trades
            </p>
          </div>
        </div>

        {/* Floating Elements */}
        <div style={{
          position: 'absolute',
          top: interpolate(frame, [0, 900], [100, 200]),
          left: interpolate(frame, [0, 900], [100, 200]),
          width: 20,
          height: 20,
          background: 'rgba(103, 126, 234, 0.3)',
          borderRadius: '50%',
          filter: 'blur(10px)'
        }} />
        
        <div style={{
          position: 'absolute',
          top: interpolate(frame, [0, 900], [300, 400]),
          right: interpolate(frame, [0, 900], [150, 250]),
          width: 30,
          height: 30,
          background: 'rgba(118, 75, 162, 0.2)',
          borderRadius: '50%',
          filter: 'blur(15px)'
        }} />
      </div>
    </AbsoluteFill>
  );
};


export default MyVideo;
