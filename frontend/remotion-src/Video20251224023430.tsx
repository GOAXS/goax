import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, spring } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // Animation timings
  const titleEntry = spring({
    frame,
    fps,
    config: { damping: 12 }
  });

  const chartEntry = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const supportLineEntry = interpolate(frame, [90, 120], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const resistanceLineEntry = interpolate(frame, [120, 150], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const buySignalEntry = interpolate(frame, [180, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const sellSignalEntry = interpolate(frame, [240, 270], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const textExplanationEntry = interpolate(frame, [300, 330], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  // Chart data points for price action
  const priceData = [
    { x: 100, y: 400 }, { x: 150, y: 350 }, { x: 200, y: 320 }, // downtrend to support
    { x: 250, y: 380 }, { x: 300, y: 420 }, { x: 350, y: 480 }, // bounce from support
    { x: 400, y: 520 }, { x: 450, y: 500 }, { x: 500, y: 520 }, // test resistance
    { x: 550, y: 480 }, { x: 600, y: 450 }, { x: 650, y: 400 }, // rejection from resistance
    { x: 700, y: 380 }, { x: 750, y: 420 }, { x: 800, y: 540 }  // breakout
  ];

  const supportLevel = 380;
  const resistanceLevel = 520;

  const createPath = (points: typeof priceData) => {
    return points.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');
  };

  const pathLength = interpolate(chartEntry, [0, 1], [0, priceData.length], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const visiblePoints = priceData.slice(0, Math.floor(pathLength));

  return (
    <AbsoluteFill>
      {/* Background with trading-themed gradient */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(135deg, #0c0c1e 0%, #1a1a2e 50%, #16213e 100%)',
        }}
      />

      {/* Grid pattern overlay */}
      <AbsoluteFill>
        <svg width={width} height={height}>
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </AbsoluteFill>

      {/* Main title */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: 60,
          transform: `scale(${titleEntry}) translateY(${interpolate(titleEntry, [0, 1], [50, 0])}px)`,
          opacity: titleEntry
        }}
      >
        <h1
          style={{
            fontSize: 72,
            fontWeight: 'bold',
            color: '#ffffff',
            textAlign: 'center',
            margin: 0,
            background: 'linear-gradient(135deg, #00d4ff, #5b73ff)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 30px rgba(91, 115, 255, 0.3)'
          }}
        >
          SUPPORT & RESISTANCE
        </h1>
        <p
          style={{
            fontSize: 28,
            color: 'rgba(255,255,255,0.8)',
            margin: '10px 0 0 0',
            fontWeight: 300
          }}
        >
          Master the fundamentals of trading
        </p>
      </AbsoluteFill>

      {/* Chart container */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 100
        }}
      >
        <div
          style={{
            width: 900,
            height: 500,
            background: 'rgba(255,255,255,0.02)',
            borderRadius: 20,
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
            padding: 40,
            transform: `scale(${chartEntry}) rotateY(${interpolate(chartEntry, [0, 1], [15, 0])}deg)`,
            opacity: chartEntry
          }}
        >
          <svg width="820" height="420" style={{ overflow: 'visible' }}>
            {/* Support line */}
            <line
              x1="50"
              y1={supportLevel - 200}
              x2={interpolate(supportLineEntry, [0, 1], [50, 800])}
              y2={supportLevel - 200}
              stroke="#00ff88"
              strokeWidth="3"
              strokeDasharray="8,4"
              opacity={supportLineEntry}
              style={{
                filter: 'drop-shadow(0 0 8px rgba(0, 255, 136, 0.6))'
              }}
            />

            {/* Support label */}
            <text
              x="820"
              y={supportLevel - 195}
              fill="#00ff88"
              fontSize="18"
              fontWeight="bold"
              opacity={supportLineEntry}
              style={{ textShadow: '0 0 10px rgba(0, 255, 136, 0.8)' }}
            >
              SUPPORT
            </text>

            {/* Resistance line */}
            <line
              x1="50"
              y1={resistanceLevel - 200}
              x2={interpolate(resistanceLineEntry, [0, 1], [50, 800])}
              y2={resistanceLevel - 200}
              stroke="#ff4757"
              strokeWidth="3"
              strokeDasharray="8,4"
              opacity={resistanceLineEntry}
              style={{
                filter: 'drop-shadow(0 0 8px rgba(255, 71, 87, 0.6))'
              }}
            />

            {/* Resistance label */}
            <text
              x="820"
              y={resistanceLevel - 195}
              fill="#ff4757"
              fontSize="18"
              fontWeight="bold"
              opacity={resistanceLineEntry}
              style={{ textShadow: '0 0 10px rgba(255, 71, 87, 0.8)' }}
            >
              RESISTANCE
            </text>

            {/* Price line */}
            {visiblePoints.length > 1 && (
              <path
                d={createPath(visiblePoints.map(p => ({ x: p.x - 50, y: p.y - 200 })))}
                fill="none"
                stroke="url(#priceGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.3))'
                }}
              />
            )}

            {/* Buy signal arrow */}
            <g opacity={buySignalEntry} transform={`scale(${buySignalEntry})`}>
              <polygon
                points="200,200 210,220 190,220"
                fill="#00ff88"
                style={{ filter: 'drop-shadow(0 0 8px rgba(0, 255, 136, 0.8))' }}
              />
              <text
                x="200"
                y="240"
                fill="#00ff88"
                fontSize="16"
                fontWeight="bold"
                textAnchor="middle"
                style={{ textShadow: '0 0 6px rgba(0, 255, 136, 0.8)' }}
              >
                BUY
              </text>
            </g>

            {/* Sell signal arrow */}
            <g opacity={sellSignalEntry} transform={`scale(${sellSignalEntry})`}>
              <polygon
                points="450,300 440,280 460,280"
                fill="#ff4757"
                style={{ filter: 'drop-shadow(0 0 8px rgba(255, 71, 87, 0.8))' }}
              />
              <text
                x="450"
                y="270"
                fill="#ff4757"
                fontSize="16"
                fontWeight="bold"
                textAnchor="middle"
                style={{ textShadow: '0 0 6px rgba(255, 71, 87, 0.8)' }}
              >
                SELL
              </text>
            </g>

            {/* Gradient definitions */}
            <defs>
              <linearGradient id="priceGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5b73ff" />
                <stop offset="50%" stopColor="#00d4ff" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </AbsoluteFill>

      {/* Key concepts */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 80,
          transform: `translateY(${interpolate(textExplanationEntry, [0, 1], [50, 0])}px)`,
          opacity: textExplanationEntry
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 60,
            maxWidth: 1000,
            justifyContent: 'space-around'
          }}
        >
          <div
            style={{
              textAlign: 'center',
              padding: 20,
              background: 'rgba(0, 255, 136, 0.1)',
              borderRadius: 15,
              border: '1px solid rgba(0, 255, 136, 0.3)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <div
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: '#00ff88',
                marginBottom: 8
              }}
            >
              SUPPORT
            </div>
            <div
              style={{
                fontSize: 16,
                color: 'rgba(255,255,255,0.8)',
                maxWidth: 200
              }}
            >
              Price level where buying interest emerges
            </div>
          </div>

          <div
            style={{
              textAlign: 'center',
              padding: 20,
              background: 'rgba(255, 71, 87, 0.1)',
              borderRadius: 15,
              border: '1px solid rgba(255, 71, 87, 0.3)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <div
              style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: '#ff4757',
                marginBottom: 8
              }}
            >
              RESISTANCE
            </div>
            <div
              style={{
                fontSize: 16,
                color: 'rgba(255,255,255,0.8)',
                maxWidth: 200
              }}
            >
              Price level where selling pressure increases
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Animated particles */}
      <AbsoluteFill>
        {[...Array(20)].map((_, i) => {
          const particleDelay = i * 15;
          const particleOpacity = interpolate(
            frame,
            [particleDelay, particleDelay + 60, 800 + particleDelay, 860 + particleDelay],
            [0, 1, 1, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: Math.random() * 4 + 1,
                height: Math.random() * 4 + 1,
                background: i % 2 === 0 ? '#00d4ff' : '#5b73ff',
                borderRadius: '50%',
                opacity: particleOpacity * 0.6,
                transform: `translateY(${interpolate(frame - particleDelay, [0, 900], [0, -100])}px)`,
                boxShadow: `0 0 10px ${i % 2 === 0 ? '#00d4ff' : '#5b73ff'}`
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


export default MyVideo;
