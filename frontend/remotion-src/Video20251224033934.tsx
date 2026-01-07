import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Generate realistic Bitcoin price data from $45,000 to $52,000
  const generatePriceData = () => {
    const data = [];
    let currentPrice = 45000;
    
    for (let i = 0; i < 30; i++) {
      const volatility = (Math.random() - 0.5) * 800; // Random price movement
      const trend = (i / 29) * 7000; // Overall upward trend to reach $52,000
      
      const open = currentPrice;
      const change = volatility + (trend / 30);
      const close = open + change;
      
      // Generate high and low based on open/close
      const high = Math.max(open, close) + Math.random() * 200;
      const low = Math.min(open, close) - Math.random() * 200;
      
      data.push({
        open,
        high,
        low,
        close,
        volume: 800 + Math.random() * 400, // Volume between 800-1200
        isGreen: close > open
      });
      
      currentPrice = close;
    }
    
    return data;
  };

  const priceData = generatePriceData();
  
  // Chart dimensions
  const chartWidth = width * 0.7;
  const chartHeight = height * 0.6;
  const chartX = (width - chartWidth) / 2;
  const chartY = height * 0.15;
  
  // Price range for scaling
  const allPrices = priceData.flatMap(d => [d.high, d.low]);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const priceRange = maxPrice - minPrice;
  
  // Animation progress
  const progress = interpolate(frame, [0, 900], [0, 30], { extrapolateRight: 'clamp' });
  const titleOpacity = interpolate(frame, [0, 60], [0, 1]);
  const gridOpacity = interpolate(frame, [30, 90], [0, 1]);
  
  // Background animation
  const bgRotation = interpolate(frame, [0, 900], [0, 360]);
  
  return (
    <AbsoluteFill>
      {/* Animated Background */}
      <AbsoluteFill style={{
        background: `linear-gradient(${bgRotation}deg, #0f0f23, #1a1a2e, #16213e)`,
      }} />
      
      {/* Floating Particles */}
      {Array.from({ length: 20 }).map((_, i) => {
        const particleY = interpolate(
          frame + i * 10,
          [0, 300],
          [height, -50],
          { extrapolateRight: 'wrap' }
        );
        const particleX = (i * 100) % width;
        const particleOpacity = interpolate(Math.sin(frame * 0.02 + i), [-1, 1], [0.1, 0.3]);
        
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: particleX,
              top: particleY,
              width: 2,
              height: 2,
              borderRadius: '50%',
              backgroundColor: '#ffd700',
              opacity: particleOpacity,
              boxShadow: '0 0 10px #ffd700'
            }}
          />
        );
      })}
      
      {/* Title */}
      <AbsoluteFill style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 40,
        opacity: titleOpacity
      }}>
        <div style={{
          fontSize: 48,
          fontWeight: 'bold',
          color: '#ffd700',
          textAlign: 'center',
          textShadow: '0 0 20px #ffd700',
          fontFamily: 'Arial, sans-serif'
        }}>
          ₿ BITCOIN PRICE CHART
        </div>
      </AbsoluteFill>
      
      {/* Price Labels */}
      <AbsoluteFill style={{ opacity: gridOpacity }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const price = minPrice + (priceRange * i / 5);
          const y = chartY + chartHeight - (i * chartHeight / 5);
          
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: chartX - 80,
                top: y - 10,
                color: '#8892b0',
                fontSize: 14,
                fontFamily: 'monospace'
              }}
            >
              ${Math.round(price).toLocaleString()}
            </div>
          );
        })}
      </AbsoluteFill>
      
      {/* Grid Lines */}
      <AbsoluteFill style={{ opacity: gridOpacity }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const y = chartY + (i * chartHeight / 5);
          
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: chartX,
                top: y,
                width: chartWidth,
                height: 1,
                backgroundColor: '#233554',
                opacity: 0.3
              }}
            />
          );
        })}
      </AbsoluteFill>
      
      {/* Volume Bars */}
      <AbsoluteFill>
        {priceData.map((candle, index) => {
          if (index >= progress) return null;
          
          const x = chartX + (index * chartWidth / 29);
          const barWidth = chartWidth / 29 * 0.6;
          const maxVolume = Math.max(...priceData.map(d => d.volume));
          const barHeight = (candle.volume / maxVolume) * (chartHeight * 0.2);
          const barY = chartY + chartHeight + 20;
          
          const barOpacity = interpolate(
            frame - index * 2,
            [0, 30],
            [0, 0.6],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          
          return (
            <div
              key={`volume-${index}`}
              style={{
                position: 'absolute',
                left: x,
                top: barY - barHeight,
                width: barWidth,
                height: barHeight,
                backgroundColor: candle.isGreen ? '#00ff88' : '#ff4757',
                opacity: barOpacity,
                boxShadow: `0 0 10px ${candle.isGreen ? '#00ff88' : '#ff4757'}`
              }}
            />
          );
        })}
      </AbsoluteFill>
      
      {/* Candlesticks */}
      <AbsoluteFill>
        {priceData.map((candle, index) => {
          if (index >= progress) return null;
          
          const x = chartX + (index * chartWidth / 29);
          const candleWidth = chartWidth / 29 * 0.8;
          
          // Scale prices to chart coordinates
          const openY = chartY + chartHeight - ((candle.open - minPrice) / priceRange) * chartHeight;
          const closeY = chartY + chartHeight - ((candle.close - minPrice) / priceRange) * chartHeight;
          const highY = chartY + chartHeight - ((candle.high - minPrice) / priceRange) * chartHeight;
          const lowY = chartY + chartHeight - ((candle.low - minPrice) / priceRange) * chartHeight;
          
          const bodyTop = Math.min(openY, closeY);
          const bodyHeight = Math.abs(closeY - openY);
          const color = candle.isGreen ? '#00ff88' : '#ff4757';
          
          const candleScale = interpolate(
            frame - index * 2,
            [0, 30],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          
          return (
            <div key={`candle-${index}`}>
              {/* Wick */}
              <div
                style={{
                  position: 'absolute',
                  left: x + candleWidth / 2 - 1,
                  top: highY,
                  width: 2,
                  height: lowY - highY,
                  backgroundColor: color,
                  transform: `scaleY(${candleScale})`,
                  transformOrigin: 'bottom',
                  boxShadow: `0 0 5px ${color}`
                }}
              />
              
              {/* Body */}
              <div
                style={{
                  position: 'absolute',
                  left: x,
                  top: bodyTop,
                  width: candleWidth,
                  height: Math.max(bodyHeight, 2),
                  backgroundColor: color,
                  border: candle.isGreen ? 'none' : `2px solid ${color}`,
                  background: candle.isGreen ? color : 'transparent',
                  transform: `scaleY(${candleScale})`,
                  transformOrigin: 'bottom',
                  boxShadow: `0 0 10px ${color}`
                }}
              />
            </div>
          );
        })}
      </AbsoluteFill>
      
      {/* Current Price Indicator */}
      <AbsoluteFill>
        {progress > 0 && (
          <div
            style={{
              position: 'absolute',
              left: chartX,
              top: chartY + chartHeight - ((priceData[Math.min(Math.floor(progress) - 1, 29)]?.close - minPrice) / priceRange) * chartHeight,
              width: chartWidth,
              height: 2,
              backgroundColor: '#ffd700',
              boxShadow: '0 0 20px #ffd700',
              opacity: 0.8
            }}
          />
        )}
      </AbsoluteFill>
      
      {/* Final Price Display */}
      {progress >= 29 && (
        <AbsoluteFill style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 40
        }}>
          <div style={{
            fontSize: 32,
            fontWeight: 'bold',
            color: '#00ff88',
            textAlign: 'center',
            textShadow: '0 0 20px #00ff88',
            fontFamily: 'Arial, sans-serif',
            opacity: interpolate(frame, [870, 900], [0, 1])
          }}>
            ${Math.round(priceData[29].close).toLocaleString()}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};


export default MyVideo;
