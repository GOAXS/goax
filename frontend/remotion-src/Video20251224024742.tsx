import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  
  // Generate Bitcoin price data from $45,000 to $52,000
  const generateCandlestickData = () => {
    const data = [];
    let currentPrice = 45000;
    
    for (let i = 0; i < 30; i++) {
      const variation = (Math.random() - 0.5) * 1000;
      const open = currentPrice;
      const close = Math.max(44000, Math.min(53000, currentPrice + variation));
      const high = Math.max(open, close) + Math.random() * 500;
      const low = Math.min(open, close) - Math.random() * 500;
      const volume = Math.random() * 100000 + 50000;
      const isGreen = close > open;
      
      data.push({ open, high, low, close, volume, isGreen });
      currentPrice = close + (i < 25 ? (52000 - 45000) / 25 : 0);
    }
    return data;
  };
  
  const candleData = generateCandlestickData();
  
  // Animation values
  const chartAppear = spring({
    frame,
    fps,
    config: { damping: 10 }
  });
  
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const priceOpacity = interpolate(frame, [20, 50], [0, 1]);
  
  // Chart dimensions
  const chartWidth = width * 0.8;
  const chartHeight = height * 0.6;
  const chartX = (width - chartWidth) / 2;
  const chartY = height * 0.15;
  
  const candleWidth = chartWidth / 35;
  const volumeHeight = height * 0.15;
  
  // Price range for scaling
  const maxPrice = Math.max(...candleData.map(d => d.high));
  const minPrice = Math.min(...candleData.map(d => d.low));
  const priceRange = maxPrice - minPrice;
  
  const maxVolume = Math.max(...candleData.map(d => d.volume));
  
  return (
    <AbsoluteFill style={{
      background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)'
    }}>
      
      {/* Animated Background Grid */}
      <AbsoluteFill style={{opacity: 0.1}}>
        {Array.from({length: 20}).map((_, i) => (
          <div
            key={`vline-${i}`}
            style={{
              position: 'absolute',
              left: `${(i + 1) * 5}%`,
              top: 0,
              bottom: 0,
              width: 1,
              background: 'rgba(255,255,255,0.2)',
              transform: `scaleY(${chartAppear})`
            }}
          />
        ))}
        {Array.from({length: 10}).map((_, i) => (
          <div
            key={`hline-${i}`}
            style={{
              position: 'absolute',
              top: `${(i + 1) * 10}%`,
              left: 0,
              right: 0,
              height: 1,
              background: 'rgba(255,255,255,0.2)',
              transform: `scaleX(${chartAppear})`
            }}
          />
        ))}
      </AbsoluteFill>

      {/* Title */}
      <div style={{
        position: 'absolute',
        top: height * 0.05,
        left: 0,
        right: 0,
        textAlign: 'center',
        opacity: titleOpacity
      }}>
        <h1 style={{
          fontSize: 48,
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, #f7931a, #ffd700)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: 0,
          textShadow: '0 0 20px rgba(247, 147, 26, 0.3)'
        }}>
          BITCOIN PRICE ANALYSIS
        </h1>
        <p style={{
          fontSize: 24,
          color: 'rgba(255,255,255,0.8)',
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
        opacity: priceOpacity
      }}>
        {Array.from({length: 6}).map((_, i) => {
          const price = maxPrice - (i * priceRange / 5);
          return (
            <div key={i} style={{
              color: 'rgba(255,255,255,0.7)',
              fontSize: 14,
              textAlign: 'right'
            }}>
              ${Math.round(price).toLocaleString()}
            </div>
          );
        })}
      </div>

      {/* Candlestick Chart */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: chartY,
        width: chartWidth,
        height: chartHeight
      }}>
        {candleData.map((candle, i) => {
          const candleAppear = spring({
            frame: frame - i * 2,
            fps,
            config: { damping: 12 }
          });
          
          const x = i * (chartWidth / 30);
          const highY = ((maxPrice - candle.high) / priceRange) * chartHeight;
          const lowY = ((maxPrice - candle.low) / priceRange) * chartHeight;
          const openY = ((maxPrice - candle.open) / priceRange) * chartHeight;
          const closeY = ((maxPrice - candle.close) / priceRange) * chartHeight;
          
          const bodyTop = Math.min(openY, closeY);
          const bodyHeight = Math.abs(closeY - openY);
          const bodyColor = candle.isGreen ? '#00ff88' : '#ff4444';
          
          return (
            <div key={i} style={{
              position: 'absolute',
              left: x,
              transform: `scaleY(${candleAppear})`,
              transformOrigin: 'bottom'
            }}>
              {/* High-Low Line */}
              <div style={{
                position: 'absolute',
                left: candleWidth / 2 - 1,
                top: highY,
                width: 2,
                height: lowY - highY,
                background: candle.isGreen ? '#00ff88' : '#ff4444',
                opacity: 0.8
              }} />
              
              {/* Candle Body */}
              <div style={{
                position: 'absolute',
                left: candleWidth * 0.1,
                top: bodyTop,
                width: candleWidth * 0.8,
                height: Math.max(bodyHeight, 2),
                background: bodyColor,
                boxShadow: `0 0 10px ${bodyColor}40`
              }} />
            </div>
          );
        })}
      </div>

      {/* Volume Bars */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: chartY + chartHeight + 40,
        width: chartWidth,
        height: volumeHeight
      }}>
        {candleData.map((candle, i) => {
          const volumeAppear = spring({
            frame: frame - i * 2 - 10,
            fps,
            config: { damping: 15 }
          });
          
          const x = i * (chartWidth / 30);
          const barHeight = (candle.volume / maxVolume) * volumeHeight;
          
          return (
            <div key={i} style={{
              position: 'absolute',
              left: x,
              bottom: 0,
              width: candleWidth * 0.8,
              height: barHeight * volumeAppear,
              background: `linear-gradient(to top, ${candle.isGreen ? '#00ff8840' : '#ff444440'}, ${candle.isGreen ? '#00ff88' : '#ff4444'})`,
              transformOrigin: 'bottom'
            }} />
          );
        })}
      </div>

      {/* Volume Label */}
      <div style={{
        position: 'absolute',
        left: chartX - 80,
        top: chartY + chartHeight + 40,
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
        opacity: priceOpacity
      }}>
        Volume
      </div>

      {/* Current Price Indicator */}
      <div style={{
        position: 'absolute',
        right: width * 0.1,
        top: height * 0.5,
        opacity: interpolate(frame, [600, 700], [0, 1])
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #00ff88, #00cc66)',
          padding: '15px 25px',
          borderRadius: 15,
          boxShadow: '0 10px 30px rgba(0,255,136,0.3)',
          border: '2px solid rgba(0,255,136,0.5)'
        }}>
          <div style={{
            color: 'white',
            fontSize: 16,
            fontWeight: 'bold'
          }}>
            Current Price
          </div>
          <div style={{
            color: 'white',
            fontSize: 32,
            fontWeight: 'bold',
            margin: '5px 0'
          }}>
            $52,000
          </div>
          <div style={{
            color: '#00ff88',
            fontSize: 18,
            fontWeight: 'bold'
          }}>
            +15.6% ↗
          </div>
        </div>
      </div>

      {/* Glowing Particles */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {Array.from({length: 15}).map((_, i) => {
          const particleFloat = spring({
            frame: frame - i * 10,
            fps,
            config: { damping: 20 }
          });
          
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${20 + (i * 4)}%`,
                top: `${10 + (i * 5)}%`,
                width: 4,
                height: 4,
                borderRadius: '50%',
                background: i % 2 === 0 ? '#00ff88' : '#f7931a',
                boxShadow: `0 0 20px ${i % 2 === 0 ? '#00ff88' : '#f7931a'}`,
                opacity: 0.6,
                transform: `translateY(${-particleFloat * 20}px)`
              }}
            />
          );
        })}
      </AbsoluteFill>
      
    </AbsoluteFill>
  );
};


export default MyVideo;
