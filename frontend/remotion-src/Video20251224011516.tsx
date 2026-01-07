import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Animation progress
  const progress = interpolate(frame, [0, 900], [0, 1], { extrapolateRight: 'clamp' });
  const chartProgress = interpolate(frame, [60, 780], [0, 1], { extrapolateRight: 'clamp' });
  
  // Price data points (hardcoded for deterministic animation)
  const priceData = [
    2500, 2520, 2540, 2580, 2620, 2650, 2680, 2720, 2750, 2780,
    2810, 2840, 2880, 2920, 2950, 2980, 3020, 3050, 3080, 3120,
    3150, 3180, 3200
  ];
  
  const volumeData = [
    850, 920, 780, 1200, 1450, 980, 1100, 1350, 890, 1250,
    1480, 760, 1320, 1580, 940, 1150, 1680, 1200, 1390, 1520,
    1100, 1280, 1450
  ];
  
  const rsiData = [
    45, 48, 52, 58, 62, 59, 65, 68, 64, 70,
    73, 69, 71, 75, 72, 68, 78, 74, 76, 79,
    75, 72, 68
  ];

  // Chart dimensions
  const chartX = 120;
  const chartY = 80;
  const chartWidth = width - 240;
  const chartHeight = 420;
  
  // Volume chart
  const volumeY = chartY + chartHeight + 40;
  const volumeHeight = 120;
  
  // RSI chart
  const rsiY = volumeY + volumeHeight + 40;
  const rsiHeight = 100;

  const visibleCandles = Math.floor(chartProgress * priceData.length);
  
  // Price animation
  const currentPrice = interpolate(
    frame,
    [60, 780],
    [2500, 3200],
    { extrapolateRight: 'clamp' }
  );

  return (
    <div style={{
      width,
      height,
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      position: 'relative',
      fontFamily: 'Arial, sans-serif'
    }}>
      
      {/* Header */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        right: 20,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{
          color: 'white',
          fontSize: 32,
          fontWeight: 'bold',
          opacity: interpolate(frame, [0, 30], [0, 1])
        }}>
          ETH/USD Professional Analysis
        </div>
        <div style={{
          color: '#00d4aa',
          fontSize: 36,
          fontWeight: 'bold',
          opacity: interpolate(frame, [30, 60], [0, 1])
        }}>
          ${currentPrice.toFixed(2)}
        </div>
      </div>

      {/* Main Price Chart Background */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: chartY,
        width: chartWidth,
        height: chartHeight,
        background: 'rgba(255, 255, 255, 0.02)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        opacity: interpolate(frame, [30, 60], [0, 1])
      }}>
        
        {/* Grid Lines */}
        {[0.2, 0.4, 0.6, 0.8].map((ratio, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: 0,
            top: chartHeight * ratio,
            width: '100%',
            height: 1,
            background: 'rgba(255, 255, 255, 0.05)'
          }} />
        ))}
        
        {/* Support Line at $2,600 */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: interpolate(2600, [2500, 3200], [chartHeight, 0]),
          width: '100%',
          height: 2,
          background: '#ff6b6b',
          opacity: interpolate(frame, [120, 180], [0, 0.8])
        }} />
        
        {/* Resistance Line at $3,100 */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: interpolate(3100, [2500, 3200], [chartHeight, 0]),
          width: '100%',
          height: 2,
          background: '#4ecdc4',
          opacity: interpolate(frame, [180, 240], [0, 0.8])
        }} />

        {/* Candlesticks */}
        {priceData.slice(0, visibleCandles).map((price, i) => {
          const nextPrice = priceData[i + 1] || price;
          const isGreen = nextPrice >= price;
          const x = (i / (priceData.length - 1)) * chartWidth;
          const candleWidth = chartWidth / priceData.length * 0.6;
          
          const high = price + (Math.sin(i * 0.5) * 20 + 30);
          const low = price - (Math.cos(i * 0.7) * 15 + 20);
          const open = price + (Math.sin(i * 0.3) * 10);
          const close = nextPrice;
          
          const bodyTop = Math.min(open, close);
          const bodyBottom = Math.max(open, close);
          const bodyHeight = Math.abs(close - open);
          
          return (
            <div key={i} style={{
              position: 'absolute',
              left: x - candleWidth / 2,
              opacity: interpolate(frame, [120 + i * 8, 150 + i * 8], [0, 1])
            }}>
              {/* Wick */}
              <div style={{
                position: 'absolute',
                left: candleWidth / 2 - 0.5,
                top: interpolate(high, [2500, 3200], [chartHeight, 0]),
                width: 1,
                height: interpolate(high - low, [0, 700], [0, chartHeight]),
                background: isGreen ? '#00d4aa' : '#ff4757'
              }} />
              
              {/* Body */}
              <div style={{
                position: 'absolute',
                left: 0,
                top: interpolate(bodyTop, [2500, 3200], [chartHeight, 0]),
                width: candleWidth,
                height: Math.max(interpolate(bodyHeight, [0, 700], [0, chartHeight]), 2),
                background: isGreen ? '#00d4aa' : '#ff4757',
                border: `1px solid ${isGreen ? '#00b894' : '#d63031'}`
              }} />
            </div>
          );
        })}
      </div>

      {/* Price Labels */}
      <div style={{
        position: 'absolute',
        left: chartX - 80,
        top: chartY,
        height: chartHeight,
        opacity: interpolate(frame, [60, 90], [0, 1])
      }}>
        {[3200, 3000, 2800, 2600, 2500].map((price, i) => (
          <div key={price} style={{
            position: 'absolute',
            top: interpolate(price, [2500, 3200], [chartHeight - 10, -10]),
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: 12,
            textAlign: 'right',
            width: 60
          }}>
            ${price}
          </div>
        ))}
      </div>

      {/* Support/Resistance Labels */}
      <div style={{
        position: 'absolute',
        left: chartX + chartWidth + 10,
        top: chartY + interpolate(2600, [2500, 3200], [chartHeight, 0]) - 10,
        color: '#ff6b6b',
        fontSize: 12,
        fontWeight: 'bold',
        opacity: interpolate(frame, [180, 210], [0, 1])
      }}>
        Support $2,600
      </div>
      
      <div style={{
        position: 'absolute',
        left: chartX + chartWidth + 10,
        top: chartY + interpolate(3100, [2500, 3200], [chartHeight, 0]) - 10,
        color: '#4ecdc4',
        fontSize: 12,
        fontWeight: 'bold',
        opacity: interpolate(frame, [240, 270], [0, 1])
      }}>
        Resistance $3,100
      </div>

      {/* Volume Chart */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: volumeY,
        width: chartWidth,
        height: volumeHeight,
        background: 'rgba(255, 255, 255, 0.02)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        opacity: interpolate(frame, [300, 330], [0, 1])
      }}>
        {volumeData.slice(0, visibleCandles).map((volume, i) => {
          const x = (i / (volumeData.length - 1)) * chartWidth;
          const barWidth = chartWidth / volumeData.length * 0.6;
          const barHeight = (volume / Math.max(...volumeData)) * volumeHeight * 0.8;
          
          return (
            <div key={i} style={{
              position: 'absolute',
              left: x - barWidth / 2,
              bottom: 0,
              width: barWidth,
              height: barHeight,
              background: 'rgba(106, 90, 205, 0.7)',
              opacity: interpolate(frame, [330 + i * 6, 360 + i * 6], [0, 1])
            }} />
          );
        })}
      </div>

      {/* Volume Label */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: volumeY - 25,
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        fontWeight: 'bold',
        opacity: interpolate(frame, [300, 330], [0, 1])
      }}>
        Volume
      </div>

      {/* RSI Chart */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: rsiY,
        width: chartWidth,
        height: rsiHeight,
        background: 'rgba(255, 255, 255, 0.02)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        opacity: interpolate(frame, [450, 480], [0, 1])
      }}>
        
        {/* RSI Overbought/Oversold Lines */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: interpolate(70, [0, 100], [rsiHeight, 0]),
          width: '100%',
          height: 1,
          background: 'rgba(255, 107, 107, 0.5)'
        }} />
        
        <div style={{
          position: 'absolute',
          left: 0,
          top: interpolate(30, [0, 100], [rsiHeight, 0]),
          width: '100%',
          height: 1,
          background: 'rgba(255, 107, 107, 0.5)'
        }} />

        {/* RSI Line */}
        <svg style={{ width: '100%', height: '100%', position: 'absolute' }}>
          <polyline
            points={rsiData.slice(0, visibleCandles).map((rsi, i) => {
              const x = (i / (rsiData.length - 1)) * chartWidth;
              const y = interpolate(rsi, [0, 100], [rsiHeight, 0]);
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke="#feca57"
            strokeWidth="2"
            opacity={interpolate(frame, [480, 540], [0, 1])}
          />
        </svg>
      </div>

      {/* RSI Label */}
      <div style={{
        position: 'absolute',
        left: chartX,
        top: rsiY - 25,
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        fontWeight: 'bold',
        opacity: interpolate(frame, [450, 480], [0, 1])
      }}>
        RSI (14)
      </div>

      {/* Bullish Signal Alert */}
      <div style={{
        position: 'absolute',
        right: 40,
        top: height / 2 - 80,
        padding: '20px 30px',
        background: 'linear-gradient(135deg, rgba(0, 212, 170, 0.2), rgba(0, 184, 148, 0.3))',
        border: '2px solid #00d4aa',
        borderRadius: 12,
        color: '#00d4aa',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        opacity: interpolate(frame, [600, 660], [0, 1]),
        transform: `scale(${interpolate(frame, [600, 660], [0.8, 1])})`
      }}>
        <div>🚀 BULLISH BREAKOUT</div>
        <div style={{ fontSize: 14, marginTop: 8, color: 'rgba(255, 255, 255, 0.8)' }}>
          +28% Price Target: $3,200
        </div>
      </div>

      {/* Technical Indicators Summary */}
      <div style={{
        position: 'absolute',
        left: 40,
        bottom: 40,
        padding: '15px 25px',
        background: 'rgba(0, 0, 0, 0.7)',
        borderRadius: 8,
        border: '1px solid rgba(255, 255, 255, 0.1)',
        opacity: interpolate(frame, [720, 780], [0, 1])
      }}>
        <div style={{ color: 'white', fontSize: 14, fontWeight: 'bold', marginBottom: 8 }}>
          Technical Analysis
        </div>
        <div style={{ color: '#00

export default MyVideo;
