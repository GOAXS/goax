import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'remotion';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

// Generate realistic Bitcoin price data
const generatePriceData = () => {
  const data = [];
  let currentPrice = 45000;
  
  for (let i = 0; i < 30; i++) {
    const volatility = 0.03;
    const trend = 0.005; // Upward trend
    const change = (Math.random() - 0.5) * volatility + trend;
    
    const open = currentPrice;
    const close = open * (1 + change);
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);
    const volume = 1000 + Math.random() * 2000;
    
    data.push({ open, high, low, close, volume });
    currentPrice = close;
  }
  
  return data;
};

const priceData = generatePriceData();

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Animation progress
  const progress = interpolate(frame, [0, 900], [0, 1]);
  const candleProgress = Math.min(progress * 30, 30);
  
  // Title animation
  const titleOpacity = spring({
    frame: frame - 30,
    config: { damping: 10, stiffness: 100 }
  });
  
  const titleY = interpolate(titleOpacity, [0, 1], [-50, 0]);
  
  // Chart dimensions
  const chartWidth = width * 0.8;
  const chartHeight = height * 0.6;
  const chartX = (width - chartWidth) / 2;
  const chartY = height * 0.2;
  
  // Price range for scaling
  const allPrices = priceData.flatMap(d => [d.high, d.low]);
  const minPrice = Math.min(...allPrices) * 0.998;
  const maxPrice = Math.max(...allPrices) * 1.002;
  const priceRange = maxPrice - minPrice;
  
  // Volume range
  const maxVolume = Math.max(...priceData.map(d => d.volume));
  
  const candleWidth = chartWidth / 30 * 0.6;
  const candleSpacing = chartWidth / 30;
  
  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
      position: 'relative',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Background Grid */}
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0.1
        }}
      >
        {/* Vertical grid lines */}
        {Array.from({ length: 10 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={chartX + (i * chartWidth / 9)}
            y1={chartY}
            x2={chartX + (i * chartWidth / 9)}
            y2={chartY + chartHeight}
            stroke="white"
            strokeWidth="1"
          />
        ))}
        {/* Horizontal grid lines */}
        {Array.from({ length: 6 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1={chartX}
            y1={chartY + (i * chartHeight / 5)}
            x2={chartX + chartWidth}
            y2={chartY + (i * chartHeight / 5)}
            stroke="white"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 40,
        left: 0,
        width: '100%',
        textAlign: 'center',
        opacity: titleOpacity,
        transform: `translateY(${titleY}px)`
      }}>
        <h1 style={{
          fontSize: 48,
          color: '#f8fafc',
          margin: 0,
          fontWeight: 'bold',
          textShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
        }}>
          Bitcoin Price Chart
        </h1>
        <p style={{
          fontSize: 18,
          color: '#94a3b8',
          margin: '10px 0 0 0'
        }}>
          $45,000 → $52,000
        </p>
      </div>

      {/* Price Labels */}
      <div style={{
        position: 'absolute',
        left: chartX - 80,
        top: chartY,
        height: chartHeight,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'flex-end'
      }}>
        {Array.from({ length: 6 }, (_, i) => {
          const price = maxPrice - (i * priceRange / 5);
          return (
            <span key={i} style={{
              color: '#94a3b8',
              fontSize: 12,
              fontWeight: 'bold'
            }}>
              ${price.toFixed(0)}
            </span>
          );
        })}
      </div>

      {/* Candlestick Chart */}
      <svg
        style={{
          position: 'absolute',
          left: chartX,
          top: chartY,
          width: chartWidth,
          height: chartHeight
        }}
      >
        {priceData.map((candle, index) => {
          const x = index * candleSpacing + candleSpacing / 2;
          const isGreen = candle.close > candle.open;
          
          // Scale prices to chart coordinates
          const openY = chartHeight - ((candle.open - minPrice) / priceRange) * chartHeight;
          const closeY = chartHeight - ((candle.close - minPrice) / priceRange) * chartHeight;
          const highY = chartHeight - ((candle.high - minPrice) / priceRange) * chartHeight;
          const lowY = chartHeight - ((candle.low - minPrice) / priceRange) * chartHeight;
          
          const candleHeight = Math.abs(closeY - openY);
          const candleTop = Math.min(openY, closeY);
          
          // Animation delay for each candle
          const candleDelay = index * 15;
          const candleOpacity = spring({
            frame: frame - candleDelay,
            config: { damping: 15, stiffness: 200 }
          });
          
          const scaleY = spring({
            frame: frame - candleDelay - 10,
            config: { damping: 12, stiffness: 150 }
          });
          
          if (index >= candleProgress) return null;
          
          return (
            <g key={index} style={{ opacity: candleOpacity }}>
              {/* High-Low line */}
              <line
                x1={x}
                y1={highY}
                x2={x}
                y2={lowY}
                stroke={isGreen ? '#10b981' : '#ef4444'}
                strokeWidth="2"
                style={{
                  filter: `drop-shadow(0 0 4px ${isGreen ? '#10b981' : '#ef4444'})`
                }}
              />
              
              {/* Candle body */}
              <rect
                x={x - candleWidth / 2}
                y={candleTop}
                width={candleWidth}
                height={Math.max(candleHeight, 2)}
                fill={isGreen ? '#10b981' : '#ef4444'}
                stroke={isGreen ? '#059669' : '#dc2626'}
                strokeWidth="1"
                style={{
                  transform: `scaleY(${scaleY})`,
                  transformOrigin: `${x}px ${candleTop + candleHeight / 2}px`,
                  filter: `drop-shadow(0 0 8px ${isGreen ? '#10b98150' : '#ef444450'})`
                }}
              />
            </g>
          );
        })}
      </svg>

      {/* Volume Bars */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: chartY + chartHeight + 40,
        width: chartWidth,
        height: 80,
        display: 'flex',
        alignItems: 'flex-end',
        gap: `${candleSpacing - candleWidth}px`
      }}>
        {priceData.map((candle, index) => {
          if (index >= candleProgress) return null;
          
          const volumeHeight = (candle.volume / maxVolume) * 80;
          const isGreen = candle.close > candle.open;
          
          const volumeDelay = index * 15 + 30;
          const volumeOpacity = spring({
            frame: frame - volumeDelay,
            config: { damping: 10, stiffness: 150 }
          });
          
          const volumeScale = spring({
            frame: frame - volumeDelay - 5,
            config: { damping: 15, stiffness: 200 }
          });
          
          return (
            <div
              key={index}
              style={{
                width: candleWidth,
                height: volumeHeight,
                background: `linear-gradient(to top, ${
                  isGreen 
                    ? 'rgba(16, 185, 129, 0.8)' 
                    : 'rgba(239, 68, 68, 0.8)'
                }, ${
                  isGreen 
                    ? 'rgba(16, 185, 129, 0.4)' 
                    : 'rgba(239, 68, 68, 0.4)'
                })`,
                opacity: volumeOpacity,
                transform: `scaleY(${volumeScale})`,
                transformOrigin: 'bottom',
                borderRadius: '2px 2px 0 0',
                boxShadow: `0 0 10px ${
                  isGreen 
                    ? 'rgba(16, 185, 129, 0.3)' 
                    : 'rgba(239, 68, 68, 0.3)'
                }`
              }}
            />
          );
        })}
      </div>

      {/* Volume Label */}
      <div style={{
        position: 'absolute',
        left: chartX - 80,
        top: chartY + chartHeight + 40,
        color: '#94a3b8',
        fontSize: 12,
        fontWeight: 'bold'
      }}>
        Volume
      </div>

      {/* Current Price Display */}
      <div style={{
        position: 'absolute',
        top: 60,
        right: 60,
        padding: '20px',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))',
        borderRadius: '12px',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        backdropFilter: 'blur(10px)',
        opacity: interpolate(frame, [600, 700], [0, 1])
      }}>
        <div style={{ color: '#94a3b8', fontSize: 14, marginBottom: '5px' }}>
          Current Price
        </div>
        <div style={{
          color: '#10b981',
          fontSize: 24,
          fontWeight: 'bold',
          textShadow: '0 0 10px rgba(16, 185, 129, 0.5)'
        }}>
          ${Math.floor(candleProgress) < 30 ? priceData[Math.floor(candleProgress) || 0]?.close.toFixed(0) : '52,000'}
        </div>
      </div>

      {/* Glowing particles effect */}
      {Array.from({ length: 20 }, (_, i) => {
        const particleDelay = i * 45;
        const particleOpacity = spring({
          frame: frame - particleDelay,
          config: { damping: 20, stiffness: 100 }
        });
        
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = 2 + Math.random() * 4;
        
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8), transparent)',
              borderRadius: '50%',
              opacity: particleOpacity * 0.6,
              animation: `float ${3 + Math.random() * 2}s ease-in-out infinite alternate`
            }}
          />
        );
      })}
    </div>
  );
};


export default MyVideo;
