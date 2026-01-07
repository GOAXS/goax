import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Generate realistic Bitcoin price data from $45,000 to $52,000
  const generateCandleData = () => {
    const candles = [];
    let currentPrice = 45000;
    
    for (let i = 0; i < 30; i++) {
      const volatility = 0.02; // 2% volatility
      const trend = (52000 - 45000) / 30; // Overall upward trend
      const randomChange = (Math.random() - 0.5) * currentPrice * volatility;
      
      const open = currentPrice;
      const close = currentPrice + trend + randomChange;
      const high = Math.max(open, close) + Math.random() * 500;
      const low = Math.min(open, close) - Math.random() * 500;
      const volume = 1000 + Math.random() * 3000;
      
      candles.push({
        open,
        high,
        low,
        close,
        volume,
        isGreen: close > open
      });
      
      currentPrice = close;
    }
    return candles;
  };
  
  const candleData = generateCandleData();
  const maxPrice = Math.max(...candleData.map(c => c.high));
  const minPrice = Math.min(...candleData.map(c => c.low));
  const maxVolume = Math.max(...candleData.map(c => c.volume));
  
  const chartWidth = width * 0.8;
  const chartHeight = height * 0.5;
  const candleWidth = chartWidth / 35; // Space between candles
  const volumeHeight = height * 0.15;
  
  // Animation progress
  const progress = interpolate(frame, [0, 180], [0, 1], { extrapolateRight: 'clamp' });
  const titleOpacity = interpolate(frame, [0, 60], [0, 1]);
  const priceOpacity = interpolate(frame, [60, 120], [0, 1]);
  
  // Current Bitcoin price animation
  const currentBitcoinPrice = interpolate(progress, [0, 1], [45000, 52000]);
  
  return (
    <AbsoluteFill>
      {/* Background */}
      <div style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
        position: 'relative'
      }}>
        
        {/* Animated grid background */}
        <AbsoluteFill>
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={`grid-v-${i}`}
              style={{
                position: 'absolute',
                left: `${(i / 19) * 100}%`,
                top: 0,
                width: 1,
                height: '100%',
                background: `rgba(255, 255, 255, ${0.05 + Math.sin(frame * 0.02 + i) * 0.02})`,
                opacity: interpolate(frame, [30, 90], [0, 1])
              }}
            />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={`grid-h-${i}`}
              style={{
                position: 'absolute',
                top: `${(i / 11) * 100}%`,
                left: 0,
                height: 1,
                width: '100%',
                background: `rgba(255, 255, 255, ${0.05 + Math.sin(frame * 0.02 + i) * 0.02})`,
                opacity: interpolate(frame, [30, 90], [0, 1])
              }}
            />
          ))}
        </AbsoluteFill>
        
        {/* Title */}
        <div style={{
          position: 'absolute',
          top: 40,
          left: width / 2,
          transform: 'translateX(-50%)',
          opacity: titleOpacity,
          textAlign: 'center'
        }}>
          <h1 style={{
            fontSize: 48,
            fontWeight: 'bold',
            color: '#ffffff',
            margin: 0,
            textShadow: '0 0 20px rgba(255, 165, 0, 0.5)'
          }}>
            Bitcoin Price Chart
          </h1>
          <div style={{
            fontSize: 32,
            color: '#f7931a',
            marginTop: 10,
            fontWeight: 'bold'
          }}>
            ${Math.round(currentBitcoinPrice).toLocaleString()}
          </div>
        </div>
        
        {/* Price labels */}
        <div style={{
          position: 'absolute',
          left: 50,
          top: height * 0.2,
          height: chartHeight,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: priceOpacity
        }}>
          {Array.from({ length: 6 }).map((_, i) => {
            const price = maxPrice - (i / 5) * (maxPrice - minPrice);
            return (
              <div
                key={i}
                style={{
                  fontSize: 14,
                  color: '#888',
                  transform: 'translateY(-50%)'
                }}
              >
                ${Math.round(price).toLocaleString()}
              </div>
            );
          })}
        </div>
        
        {/* Main chart container */}
        <div style={{
          position: 'absolute',
          left: width * 0.1,
          top: height * 0.2,
          width: chartWidth,
          height: chartHeight + volumeHeight,
          opacity: interpolate(frame, [90, 150], [0, 1])
        }}>
          
          {/* Candlesticks */}
          {candleData.map((candle, index) => {
            const x = (index / 29) * chartWidth;
            const candleProgress = interpolate(progress, [index / 30, (index + 1) / 30], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp'
            });
            
            // Calculate positions
            const highY = ((maxPrice - candle.high) / (maxPrice - minPrice)) * chartHeight;
            const lowY = ((maxPrice - candle.low) / (maxPrice - minPrice)) * chartHeight;
            const openY = ((maxPrice - candle.open) / (maxPrice - minPrice)) * chartHeight;
            const closeY = ((maxPrice - candle.close) / (maxPrice - minPrice)) * chartHeight;
            
            const bodyTop = Math.min(openY, closeY);
            const bodyHeight = Math.abs(closeY - openY);
            const color = candle.isGreen ? '#00ff88' : '#ff4757';
            
            return (
              <div key={index}>
                {/* Wick */}
                <div style={{
                  position: 'absolute',
                  left: x + candleWidth / 2 - 1,
                  top: highY,
                  width: 2,
                  height: (lowY - highY) * candleProgress,
                  background: color,
                  opacity: 0.8,
                  boxShadow: `0 0 10px ${color}40`
                }} />
                
                {/* Body */}
                <div style={{
                  position: 'absolute',
                  left: x + 2,
                  top: bodyTop,
                  width: candleWidth - 4,
                  height: bodyHeight * candleProgress,
                  background: candle.isGreen ? 'transparent' : color,
                  border: `2px solid ${color}`,
                  boxShadow: `0 0 15px ${color}30`,
                  transform: `scaleY(${candleProgress})`,
                  transformOrigin: 'bottom'
                }} />
                
                {/* Volume bar */}
                <div style={{
                  position: 'absolute',
                  left: x + 2,
                  top: chartHeight + 20,
                  width: candleWidth - 4,
                  height: (candle.volume / maxVolume) * volumeHeight * candleProgress,
                  background: `linear-gradient(to top, ${color}60, ${color}20)`,
                  transformOrigin: 'bottom',
                  opacity: 0.7
                }} />
              </div>
            );
          })}
        </div>
        
        {/* Floating particles */}
        <AbsoluteFill>
          {Array.from({ length: 15 }).map((_, i) => {
            const x = interpolate(
              frame + i * 20,
              [0, 900],
              [-100, width + 100],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            const y = (Math.sin(frame * 0.02 + i) * 50) + (i * height) / 15;
            
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  background: '#f7931a',
                  opacity: interpolate(frame, [120, 180], [0, 0.6]),
                  boxShadow: '0 0 10px #f7931a'
                }}
              />
            );
          })}
        </AbsoluteFill>
        
        {/* Bottom stats */}
        <div style={{
          position: 'absolute',
          bottom: 40,
          left: width / 2,
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '60px',
          opacity: interpolate(frame, [150, 180], [0, 1])
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#888', fontSize: 14 }}>24h Change</div>
            <div style={{ color: '#00ff88', fontSize: 24, fontWeight: 'bold' }}>
              +${(52000 - 45000).toLocaleString()}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#888', fontSize: 14 }}>Volume</div>
            <div style={{ color: '#ffffff', fontSize: 24, fontWeight: 'bold' }}>
              2.4B
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#888', fontSize: 14 }}>Market Cap</div>
            <div style={{ color: '#f7931a', fontSize: 24, fontWeight: 'bold' }}>
              1.02T
            </div>
          </div>
        </div>
        
      </div>
    </AbsoluteFill>
  );
};


export default MyVideo;
