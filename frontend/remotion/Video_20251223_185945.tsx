import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from 'remotion';

const VideoComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  
  // Animation calculations
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  const titleScale = spring({ frame, fps, from: 0.5, to: 1, config: { damping: 200 } });
  
  const subtitleOpacity = interpolate(frame, [30, 60], [0, 1], { extrapolateRight: 'clamp' });
  const subtitleY = interpolate(frame, [30, 60], [50, 0], { extrapolateRight: 'clamp' });
  
  const featuresOpacity = interpolate(frame, [120, 150], [0, 1], { extrapolateRight: 'clamp' });
  const featuresScale = spring({ frame: frame - 120, fps, from: 0.8, to: 1, config: { damping: 200 } });
  
  const logoRotation = interpolate(frame, [0, durationInFrames], [0, 360]);
  const logoScale = spring({ frame: frame - 60, fps, from: 0, to: 1, config: { damping: 300 } });
  
  const ctaOpacity = interpolate(frame, [600, 650], [0, 1], { extrapolateRight: 'clamp' });
  const ctaScale = spring({ frame: frame - 600, fps, from: 0.3, to: 1, config: { damping: 150 } });
  
  const particleAnimation = interpolate(frame, [0, durationInFrames], [0, 100]);
  
  return (
    <div style={{ 
      width, 
      height,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Animated background particles */}
      <div style={{
        position: 'absolute',
        top: `${20 + Math.sin(particleAnimation * 0.02) * 10}%`,
        left: `${10 + Math.cos(particleAnimation * 0.015) * 15}%`,
        width: 60,
        height: 60,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.1)',
        transform: `scale(${Math.sin(particleAnimation * 0.01) + 1})`
      }} />
      
      <div style={{
        position: 'absolute',
        top: `${70 + Math.cos(particleAnimation * 0.025) * 10}%`,
        right: `${15 + Math.sin(particleAnimation * 0.02) * 20}%`,
        width: 40,
        height: 40,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.15)',
        transform: `scale(${Math.cos(particleAnimation * 0.012) + 1.5})`
      }} />
      
      {/* Logo/Icon */}
      <Sequence from={60} durationInFrames={durationInFrames - 60}>
        <div style={{
          position: 'absolute',
          top: 80,
          right: 100,
          width: 80,
          height: 80,
          borderRadius: '20px',
          background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: logoScale > 0 ? 1 : 0,
          transform: `scale(${logoScale}) rotate(${logoRotation * 0.5}deg)`,
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
        }}>
          <div style={{
            fontSize: 32,
            fontWeight: 'bold',
            color: 'white'
          }}>🎬</div>
        </div>
      </Sequence>
      
      {/* Main Title */}
      <Sequence from={0} durationInFrames={durationInFrames}>
        <h1 style={{ 
          fontSize: 120,
          fontWeight: 'bold',
          color: 'white',
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          textAlign: 'center',
          textShadow: '0 10px 30px rgba(0,0,0,0.5)',
          background: 'linear-gradient(45deg, #fff, #f0f0f0)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 20
        }}>
          Video Platform
        </h1>
      </Sequence>
      
      {/* Subtitle */}
      <Sequence from={30} durationInFrames={durationInFrames - 30}>
        <p style={{
          fontSize: 36,
          color: 'rgba(255, 255, 255, 0.9)',
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          textAlign: 'center',
          fontWeight: 300,
          letterSpacing: 2,
          textShadow: '0 5px 15px rgba(0,0,0,0.3)'
        }}>
          Create Stunning Videos with Code
        </p>
      </Sequence>
      
      {/* Feature Cards */}
      <Sequence from={120} durationInFrames={durationInFrames - 120}>
        <div style={{
          display: 'flex',
          gap: 40,
          marginTop: 80,
          opacity: featuresOpacity,
          transform: `scale(${featuresScale})`
        }}>
          {['🚀 Fast', '✨ Beautiful', '🎯 Precise'].map((feature, index) => (
            <div key={index} style={{
              padding: '20px 40px',
              background: 'rgba(255, 255, 255, 0.15)',
              borderRadius: 15,
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: 'white',
              fontSize: 24,
              fontWeight: 600,
              textAlign: 'center',
              boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
              transform: `translateY(${Math.sin((frame + index * 30) * 0.02) * 5}px)`
            }}>
              {feature}
            </div>
          ))}
        </div>
      </Sequence>
      
      {/* Call to Action */}
      <Sequence from={600} durationInFrames={durationInFrames - 600}>
        <div style={{
          position: 'absolute',
          bottom: 120,
          opacity: ctaOpacity,
          transform: `scale(${ctaScale})`
        }}>
          <div style={{
            padding: '20px 60px',
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)',
            borderRadius: 50,
            color: 'white',
            fontSize: 28,
            fontWeight: 700,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '0 20px 40px rgba(255, 107, 107, 0.4)',
            border: 'none',
            letterSpacing: 1
          }}>
            Start Creating Now
          </div>
        </div>
      </Sequence>
      
      {/* Progress Bar */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        height: 6,
        width: `${(frame / durationInFrames) * 100}%`,
        background: 'linear-gradient(90deg, #ff6b6b, #4ecdc4, #45b7d1)',
        transition: 'width 0.1s ease'
      }} />
      
    </div>
  );
};

export default VideoComponent;
