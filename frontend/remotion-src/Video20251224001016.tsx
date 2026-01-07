import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  
  // Generate 30 candlestick data points from $45,000 to $52,000
  const generateCandleData = () => {
    const candles = [];
    let currentPrice = 45000;
    
    for (let i = 0; i < 30; i++) {
      const isGreen = Math.random() > 0.4; // 60% chance of green candle
      const volatility = 200 + Math.random() * 400;
      
      const open = currentPrice;
      const close = isGreen ? 
        open + Math.random() * volatility : 
        open - Math.random() * volatility;
      
      const high = Math.max(open, close) + Math.random() * 150;
      const low = Math.min(open, close) - Math.random() * 150;
      
      // Ensure overall upward trend
      currentPrice = close + (7000 / 30) * (i + 1) * 0.3 + (Math.random() - 0.5) * 100;
      
      candles.push({
        open,
        high,
        low,
        close,
        volume: 10000 + Math.random() * 50000,
        isGreen
      });
    }
    return candles;
  };

  const candleData = generateCandleData();
  
  // Calculate moving average
  const movingAverage = candleData.map((_, index) => {
    const start = Math.max(0, index - 6);
    const subset = candleData.slice(start, index + 1);
    const avg = subset.reduce((sum, candle) => sum + candle.close, 0) / subset.length;
    return avg;
  });

  // Chart dimensions
  const chartMargin = {top: 80, right: 100, bottom: 200, left: 100};
  const chartWidth = width - chartMargin.left - chartMargin.right;
  const chartHeight = height - chartMargin.top - chartMargin.bottom;
  const volumeHeight = 120;
  const priceChartHeight = chartHeight - volumeHeight - 40;

  // Price range
  const allPrices = candleData.flatMap(d => [d.high, d.low]);
  const minPrice = Math.min(...allPrices) * 0.995;
  const maxPrice = Math.max(...allPrices) * 1.005;
  
  // Volume range
  const maxVolume = Math.max(...candleData.map(d => d.volume));

  // Animation progress
  const progress = spring({
    frame,
    fps,
    config: {
      damping: 100,
      stiffness: 200,
      mass: 1,
    },
  });

  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const gridOpacity = interpolate(frame, [15, 45], [0, 0.3]);

  return (
    <AbsoluteFill>
      {/* Background */}
      <div style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b69 100%)',
        position: 'relative'
      }}>
        
        {/* Grid Lines */}
        <svg 
          width={width} 
          height={height} 
          style={{position: 'absolute', top: 0, left: 0, opacity: gridOpacity}}
        >
          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <line
              key={`h-${i}`}
              x1={chartMargin.left}
              y1={chartMargin.top + priceChartHeight * ratio}
              x2={chartMargin.left + chartWidth}
              y2={chartMargin.top + priceChartHeight * ratio}
              stroke="#ffffff15"
              strokeWidth={1}
            />
          ))}
          
          {/* Vertical grid lines */}
          {Array.from({length: 7}, (_, i) => (
            <line
              key={`v-${i}`}
              x1={chartMargin.left + (chartWidth / 6) * i}
              y1={chartMargin.top}
              x2={chartMargin.left + (chartWidth / 6) * i}
              y2={chartMargin.top + priceChartHeight}
              stroke="#ffffff15"
              strokeWidth={1}
            />
          ))}
        </svg>

        {/* Title */}
        <div style={{
          position: 'absolute',
          top: 20,
          left: chartMargin.left,
          fontSize: 28,
          fontWeight: 'bold',
          color: '#ffffff',
          opacity: titleOpacity,
          fontFamily: 'Arial, sans-serif'
        }}>
          Bitcoin Price Chart
        </div>

        {/* Price Labels */}
        <div style={{
          position: 'absolute',
          right: chartMargin.right - 80,
          top: chartMargin.top,
          height: priceChartHeight,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: gridOpacity * 3
        }}>
          {[maxPrice, maxPrice * 0.75 + minPrice * 0.25, maxPrice * 0.5 + minPrice * 0.5, maxPrice * 0.25 + minPrice * 0.75, minPrice].map((price, i) => (
            <div key={i} style={{
              fontSize: 12,
              color: '#ffffff80',
              fontFamily: 'monospace'
            }}>
              ${Math.round(price).toLocaleString()}
            </div>
          ))}
        </div>

        {/* Chart SVG */}
        <svg 
          width={width} 
          height={height} 
          style={{position: 'absolute', top: 0, left: 0}}
        >
          {/* Candlesticks */}
          {candleData.map((candle, index) => {
            const x = chartMargin.left + (index / 29) * chartWidth;
            const candleWidth = Math.max(2, chartWidth / 30 * 0.6);
            
            const openY = chartMargin.top + ((maxPrice - candle.open) / (maxPrice - minPrice)) * priceChartHeight;
            const closeY = chartMargin.top + ((maxPrice - candle.close) / (maxPrice - minPrice)) * priceChartHeight;
            const highY = chartMargin.top + ((maxPrice - candle.high) / (maxPrice - minPrice)) * priceChartHeight;
            const lowY = chartMargin.top + ((maxPrice - candle.low) / (maxPrice - minPrice)) * priceChartHeight;
            
            const candleProgress = interpolate(frame, [index * 2, index * 2 + 15], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            
            const animatedCloseY = openY + (closeY - openY) * candleProgress;
            const animatedHighY = highY * candleProgress + openY * (1 - candleProgress);
            const animatedLowY = lowY * candleProgress + openY * (1 - candleProgress);
            
            if (candleProgress <= 0) return null;
            
            return (
              <g key={index} opacity={candleProgress}>
                {/* Wick */}
                <line
                  x1={x}
                  y1={animatedHighY}
                  x2={x}
                  y2={animatedLowY}
                  stroke={candle.isGreen ? '#00ff88' : '#ff4757'}
                  strokeWidth={1}
                />
                
                {/* Body */}
                <rect
                  x={x - candleWidth / 2}
                  y={Math.min(openY, animatedCloseY)}
                  width={candleWidth}
                  height={Math.abs(animatedCloseY - openY)}
                  fill={candle.isGreen ? '#00ff88' : '#ff4757'}
                  stroke={candle.isGreen ? '#00ff88' : '#ff4757'}
                  strokeWidth={1}
                />
              </g>
            );
          })}

          {/* Moving Average Line */}
          <path
            d={movingAverage.map((price, index) => {
              const x = chartMargin.left + (index / 29) * chartWidth;
              const y = chartMargin.top + ((maxPrice - price) / (maxPrice - minPrice)) * priceChartHeight;
              
              const lineProgress = interpolate(frame, [index * 2, index * 2 + 10], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              
              if (lineProgress <= 0) return '';
              
              return index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
            }).join(' ')}
            stroke="#ffd700"
            strokeWidth={2}
            fill="none"
            opacity={interpolate(frame, [30, 60], [0, 0.8])}
          />

          {/* Volume Bars */}
          {candleData.map((candle, index) => {
            const x = chartMargin.left + (index / 29) * chartWidth;
            const barWidth = Math.max(1, chartWidth / 30 * 0.4);
            const barHeight = (candle.volume / maxVolume) * volumeHeight;
            const barY = chartMargin.top + priceChartHeight + 60;
            
            const volumeProgress = interpolate(frame, [index * 2 + 10, index * 2 + 25], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            
            if (volumeProgress <= 0) return null;
            
            return (
              <rect
                key={`volume-${index}`}
                x={x - barWidth / 2}
                y={barY + volumeHeight - barHeight * volumeProgress}
                width={barWidth}
                height={barHeight * volumeProgress}
                fill="#ffffff40"
                opacity={volumeProgress}
              />
            );
          })}
        </svg>

        {/* Volume Label */}
        <div style={{
          position: 'absolute',
          bottom: chartMargin.bottom - 60,
          left: chartMargin.left,
          fontSize: 14,
          color: '#ffffff80',
          fontFamily: 'Arial, sans-serif',
          opacity: interpolate(frame, [60, 90], [0, 1])
        }}>
          Volume
        </div>

        {/* Legend */}
        <div style={{
          position: 'absolute',
          top: 20,
          right: chartMargin.right,
          display: 'flex',
          gap: 20,
          opacity: interpolate(frame, [120, 150], [0, 1])
        }}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <div style={{
              width: 16,
              height: 3,
              background: '#ffd700'
            }} />
            <span style={{color: '#ffffff', fontSize: 12, fontFamily: 'Arial, sans-serif'}}>
              MA(7)
            </span>
          </div>
        </div>

        {/* Animated particles */}
        {Array.from({length: 20}, (_, i) => {
          const particleProgress = interpolate(frame, [i * 5, i * 5 + 180], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          
          const x = (i * 97) % width;
          const y = (i * 67) % height;
          
          return (
            <div
              key={`particle-${i}`}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 2,
                height: 2,
                background: '#ffd70040',
                borderRadius: '50%',
                opacity: Math.sin(particleProgress * Math.PI) * 0.5
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};


export default MyVideo;
