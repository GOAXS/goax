import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps, durationInFrames} = useVideoConfig();
  
  // HARDCODED price data - NO Math.random()!
  const candleData = [
    {open: 45000, high: 45800, low: 44700, close: 45500, volume: 12000},
    {open: 45500, high: 46200, low: 45300, close: 46000, volume: 15000},
    {open: 46000, high: 46500, low: 45800, close: 46300, volume: 13500},
    {open: 46300, high: 47000, low: 46200, close: 46800, volume: 18000},
    {open: 46800, high: 47200, low: 46500, close: 46900, volume: 14000},
    {open: 46900, high: 47500, low: 46700, close: 47300, volume: 16000},
    {open: 47300, high: 47800, low: 47000, close: 47600, volume: 17500},
    {open: 47600, high: 48200, low: 47500, close: 48000, volume: 19000},
    {open: 48000, high: 48500, low: 47800, close: 48200, volume: 15500},
    {open: 48200, high: 48800, low: 48000, close: 48600, volume: 21000},
    {open: 48600, high: 49200, low: 48400, close: 49000, volume: 18500},
    {open: 49000, high: 49500, low: 48800, close: 49200, volume: 16500},
    {open: 49200, high: 49800, low: 49000, close: 49600, volume: 22000},
    {open: 49600, high: 50200, low: 49400, close: 50000, volume: 24000},
    {open: 50000, high: 50500, low: 49700, close: 50200, volume: 20000},
    {open: 50200, high: 50800, low: 50000, close: 50600, volume: 23000},
    {open: 50600, high: 51200, low: 50400, close: 51000, volume: 25000},
    {open: 51000, high: 51500, low: 50800, close: 51200, volume: 21500},
    {open: 51200, high: 51800, low: 51000, close: 51600, volume: 26000},
    {open: 51600, high: 52200, low: 51400, close: 52000, volume: 28000}
  ];
  
  const chartMargin = {top: 80, right: 120, bottom: 200, left: 100};
  const chartWidth = width - chartMargin.left - chartMargin.right;
  const priceChartHeight = (height - chartMargin.top - chartMargin.bottom) * 0.7;
  const volumeHeight = 120;
  
  const minPrice = Math.min(...candleData.map(d => d.low)) * 0.995;
  const maxPrice = Math.max(...candleData.map(d => d.high)) * 1.005;
  const maxVolume = Math.max(...candleData.map(d => d.volume));
  
  const priceToY = (price: number) => {
    return chartMargin.top + ((maxPrice - price) / (maxPrice - minPrice)) * priceChartHeight;
  };
  
  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  
  return (
    <AbsoluteFill style={{background: '#0a0e27'}}>
      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 30,
        left: chartMargin.left,
        fontSize: 36,
        fontWeight: 'bold',
        color: 'white',
        opacity: titleOpacity
      }}>
        Bitcoin Price Chart
      </div>
      
      {/* Grid */}
      <svg width={width} height={height} style={{position: 'absolute'}}>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line
            key={i}
            x1={chartMargin.left}
            y1={chartMargin.top + priceChartHeight * ratio}
            x2={chartMargin.left + chartWidth}
            y2={chartMargin.top + priceChartHeight * ratio}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={1}
          />
        ))}
      </svg>
      
      {/* Price Labels */}
      <div style={{position: 'absolute', right: 30, top: chartMargin.top, height: priceChartHeight, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
        {[maxPrice, (maxPrice + minPrice) / 2, minPrice].map((price, i) => (
          <div key={i} style={{fontSize: 14, color: 'rgba(255,255,255,0.6)', fontFamily: 'monospace'}}>
            ${Math.round(price).toLocaleString()}
          </div>
        ))}
      </div>
      
      {/* Candlesticks */}
      <svg width={width} height={height} style={{position: 'absolute'}}>
        {candleData.map((candle, i) => {
          const x = chartMargin.left + (i / (candleData.length - 1)) * chartWidth;
          const candleWidth = chartWidth / candleData.length * 0.6;
          
          const candleProgress = interpolate(
            frame,
            [i * 5, i * 5 + 20],
            [0, 1],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
          );
          
          if (candleProgress === 0) return null;
          
          const openY = priceToY(candle.open);
          const closeY = priceToY(candle.close);
          const highY = priceToY(candle.high);
          const lowY = priceToY(candle.low);
          
          const isGreen = candle.close > candle.open;
          const color = isGreen ? '#00ff88' : '#ff4444';
          
          return (
            <g key={i} opacity={candleProgress}>
              <line x1={x} y1={highY} x2={x} y2={lowY} stroke={color} strokeWidth={2} />
              <rect
                x={x - candleWidth / 2}
                y={Math.min(openY, closeY)}
                width={candleWidth}
                height={Math.max(2, Math.abs(closeY - openY))}
                fill={color}
              />
            </g>
          );
        })}
      </svg>
      
      {/* Volume Bars */}
      <svg width={width} height={height} style={{position: 'absolute'}}>
        {candleData.map((candle, i) => {
          const x = chartMargin.left + (i / (candleData.length - 1)) * chartWidth;
          const barWidth = chartWidth / candleData.length * 0.4;
          const barHeight = (candle.volume / maxVolume) * volumeHeight;
          const barY = chartMargin.top + priceChartHeight + 60;
          
          const volumeProgress = interpolate(
            frame,
            [i * 5 + 10, i * 5 + 25],
            [0, 1],
            {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
          );
          
          if (volumeProgress === 0) return null;
          
          return (
            <rect
              key={i}
              x={x - barWidth / 2}
              y={barY + volumeHeight - barHeight * volumeProgress}
              width={barWidth}
              height={barHeight * volumeProgress}
              fill="rgba(255,255,255,0.3)"
            />
          );
        })}
      </svg>
      
      <div style={{
        position: 'absolute',
        bottom: chartMargin.bottom - 50,
        left: chartMargin.left,
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)'
      }}>
        Volume
      </div>
    </AbsoluteFill>
  );
};

export default MyVideo;
