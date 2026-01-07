import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'remotion';
import {useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, spring} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  
  // Title animation
  const titleScale = spring({
    frame,
    fps,
    config: {
      damping: 12,
      stiffness: 100,
      mass: 0.5,
    },
  });
  
  const titleOpacity = interpolate(frame, [0, 20], [0, 1]);
  
  // Dog entrance (from left)
  const dogX = interpolate(
    frame,
    [60, 120],
    [-200, width * 0.25],
    {extrapolateRight: 'clamp'}
  );
  
  const dogBounce = spring({
    frame: frame - 60,
    fps,
    config: {
      damping: 8,
      stiffness: 150,
    },
  });
  
  // Cat entrance (from right)
  const catX = interpolate(
    frame,
    [90, 150],
    [width + 200, width * 0.75],
    {extrapolateRight: 'clamp'}
  );
  
  const catBounce = spring({
    frame: frame - 90,
    fps,
    config: {
      damping: 10,
      stiffness: 120,
    },
  });
  
  // VS text animation
  const vsScale = spring({
    frame: frame - 120,
    fps,
    config: {
      damping: 15,
      stiffness: 200,
    },
  });
  
  const vsRotation = interpolate(frame, [120, 180], [0, 360]);
  
  // Background pulse effect
  const bgPulse = interpolate(
    Math.sin((frame / 30) * Math.PI),
    [-1, 1],
    [0.95, 1.05]
  );
  
  // Sparkle effects
  const sparkle1 = interpolate(
    Math.sin((frame / 15) * Math.PI),
    [-1, 1],
    [0.5, 1]
  );
  
  const sparkle2 = interpolate(
    Math.cos((frame / 20) * Math.PI),
    [-1, 1],
    [0.3, 0.8]
  );
  
  // Final battle glow
  const battleGlow = interpolate(frame, [300, 450], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  return (
    <AbsoluteFill>
      {/* Background with gradient and pulse */}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4)',
          backgroundSize: '400% 400%',
          animation: `gradientShift 4s ease infinite`,
          transform: `scale(${bgPulse})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {/* Animated background pattern */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at ${interpolate(frame, [0, 450], [20, 80])}% ${interpolate(frame, [0, 450], [30, 70])}%, rgba(255,255,255,0.1) 0%, transparent 50%)`,
          }}
        />
        
        {/* Title */}
        <div
          style={{
            position: 'absolute',
            top: height * 0.15,
            left: 0,
            right: 0,
            textAlign: 'center',
            transform: `scale(${titleScale})`,
            opacity: titleOpacity,
          }}
        >
          <h1
            style={{
              fontSize: 72,
              fontWeight: '900',
              background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              textShadow: '0 4px 20px rgba(0,0,0,0.3)',
              margin: 0,
              letterSpacing: '3px',
            }}
          >
            ULTIMATE
          </h1>
          <h2
            style={{
              fontSize: 48,
              fontWeight: '700',
              color: 'white',
              textShadow: '0 2px 10px rgba(0,0,0,0.5)',
              margin: 0,
              marginTop: 10,
            }}
          >
            SHOWDOWN
          </h2>
        </div>

        {/* Dog Character */}
        <div
          style={{
            position: 'absolute',
            left: dogX,
            top: height * 0.45,
            transform: `scale(${dogBounce}) rotate(${interpolate(dogBounce, [0, 1], [-5, 0])}deg)`,
            filter: `drop-shadow(0 10px 25px rgba(0,0,0,0.3))`,
          }}
        >
          <div
            style={{
              fontSize: 120,
              textAlign: 'center',
              position: 'relative',
            }}
          >
            🐕
            <div
              style={{
                position: 'absolute',
                top: -20,
                left: -20,
                right: -20,
                bottom: -20,
                background: 'radial-gradient(circle, rgba(255,107,107,0.4) 0%, transparent 70%)',
                borderRadius: '50%',
                transform: `scale(${sparkle1})`,
              }}
            />
          </div>
          <div
            style={{
              textAlign: 'center',
              marginTop: 10,
              fontSize: 24,
              fontWeight: 'bold',
              color: '#ff6b6b',
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
            }}
          >
            TEAM DOG
          </div>
        </div>

        {/* Cat Character */}
        <div
          style={{
            position: 'absolute',
            left: catX,
            top: height * 0.45,
            transform: `scale(${catBounce}) rotate(${interpolate(catBounce, [0, 1], [5, 0])}deg)`,
            filter: `drop-shadow(0 10px 25px rgba(0,0,0,0.3))`,
          }}
        >
          <div
            style={{
              fontSize: 120,
              textAlign: 'center',
              position: 'relative',
            }}
          >
            🐱
            <div
              style={{
                position: 'absolute',
                top: -20,
                left: -20,
                right: -20,
                bottom: -20,
                background: 'radial-gradient(circle, rgba(78,205,196,0.4) 0%, transparent 70%)',
                borderRadius: '50%',
                transform: `scale(${sparkle2})`,
              }}
            />
          </div>
          <div
            style={{
              textAlign: 'center',
              marginTop: 10,
              fontSize: 24,
              fontWeight: 'bold',
              color: '#4ecdc4',
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
            }}
          >
            TEAM CAT
          </div>
        </div>

        {/* VS Text */}
        <div
          style={{
            position: 'absolute',
            top: height * 0.5,
            left: '50%',
            transform: `translateX(-50%) scale(${vsScale}) rotate(${vsRotation}deg)`,
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontSize: 80,
              fontWeight: '900',
              background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              textShadow: '0 0 30px rgba(255,255,255,0.8)',
              filter: 'drop-shadow(0 4px 15px rgba(0,0,0,0.5))',
            }}
          >
            VS
          </div>
        </div>

        {/* Battle glow effect */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at center, rgba(255,255,255,${battleGlow * 0.3}) 0%, transparent 60%)`,
            pointerEvents: 'none',
          }}
        />

        {/* Lightning effects */}
        {frame > 350 && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(${interpolate(frame, [350, 400], [0, 180])}deg, 
                rgba(255,255,255,${interpolate(frame, [350, 380, 400], [0, 0.8, 0])}) 0%, 
                transparent 20%, 
                rgba(255,255,255,${interpolate(frame, [350, 380, 400], [0, 0.6, 0])}) 40%, 
                transparent 60%,
                rgba(255,255,255,${interpolate(frame, [350, 380, 400], [0, 0.4, 0])}) 80%, 
                transparent 100%)`,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>

      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </AbsoluteFill>
  );
};


export default MyVideo;
