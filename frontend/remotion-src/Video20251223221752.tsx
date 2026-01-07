import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  
  // Animation timing
  const totalDuration = 15 * fps; // 450 frames
  
  // Background animation
  const bgColorProgress = interpolate(frame, [0, totalDuration], [0, 360]);
  
  // Dog animation - enters from left, chases across screen
  const dogProgress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 8, stiffness: 60 }
  });
  const dogX = interpolate(dogProgress, [0, 1], [-200, width * 0.6]);
  const dogBounce = Math.sin(frame * 0.3) * 8;
  
  // Cat animation - starts centered, runs away
  const catStartFrame = 60;
  const catProgress = spring({
    frame: frame - catStartFrame,
    fps,
    config: { damping: 12, stiffness: 80 }
  });
  const catX = interpolate(catProgress, [0, 1], [width * 0.5, width + 100]);
  const catY = height * 0.4 + Math.sin((frame - catStartFrame) * 0.4) * 12;
  
  // Chase intensity effect
  const chaseIntensity = interpolate(frame, [60, 180], [0, 1], { extrapolateRight: 'clamp' });
  const screenShake = chaseIntensity * Math.sin(frame * 0.8) * 3;
  
  // Speed lines effect
  const speedLinesOpacity = interpolate(frame, [90, 120, 300, 330], [0, 1, 1, 0]);
  
  // Title animation
  const titleOpacity = interpolate(frame, [0, 60], [0, 1]);
  const titleScale = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120 }
  });
  
  // Final catch moment
  const catchMoment = frame > 300;
  const finalScale = catchMoment ? interpolate(frame, [300, 330], [1, 1.2]) : 1;

  return (
    <AbsoluteFill>
      {/* Dynamic gradient background */}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: `linear-gradient(${bgColorProgress}deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4)`,
          backgroundSize: '400% 400%',
          animation: `gradientShift 3s ease infinite`,
          transform: `translate(${screenShake}px, ${screenShake * 0.5}px)`
        }}
      />
      
      {/* Speed lines background effect */}
      <AbsoluteFill>
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${20 + i * 12}%`,
              left: 0,
              width: '100%',
              height: '4px',
              background: `linear-gradient(90deg, transparent, rgba(255,255,255,${speedLinesOpacity * 0.6}), transparent)`,
              transform: `translateX(${interpolate(frame, [0, totalDuration], [-width, width * 2])}px)`,
              opacity: speedLinesOpacity
            }}
          />
        ))}
      </AbsoluteFill>

      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: height * 0.1,
          width: '100%',
          textAlign: 'center',
          opacity: titleOpacity,
          transform: `scale(${titleScale})`
        }}
      >
        <h1
          style={{
            fontSize: 72,
            fontWeight: 'bold',
            color: 'white',
            textShadow: '4px 4px 8px rgba(0,0,0,0.5)',
            margin: 0,
            fontFamily: 'Arial, sans-serif'
          }}
        >
          THE CHASE
        </h1>
        <div
          style={{
            fontSize: 24,
            color: 'rgba(255,255,255,0.9)',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            marginTop: 10
          }}
        >
          Dog vs Cat Showdown
        </div>
      </div>

      {/* Cat character */}
      <div
        style={{
          position: 'absolute',
          left: catX,
          top: catY,
          transform: `scale(${finalScale}) ${catchMoment ? 'rotate(15deg)' : 'rotate(0deg)'}`,
          transition: 'transform 0.2s ease'
        }}
      >
        <div
          style={{
            fontSize: 80,
            filter: `drop-shadow(4px 4px 8px rgba(0,0,0,0.3))`,
            transform: frame > catStartFrame ? 'scaleX(-1)' : 'scaleX(1)'
          }}
        >
          🐱
        </div>
        {/* Cat panic effect */}
        {frame > catStartFrame && (
          <div
            style={{
              position: 'absolute',
              top: -20,
              left: -20,
              fontSize: 30,
              opacity: interpolate(frame, [catStartFrame, catStartFrame + 30], [0, 1])
            }}
          >
            💨💨
          </div>
        )}
      </div>

      {/* Dog character */}
      <div
        style={{
          position: 'absolute',
          left: dogX,
          top: height * 0.4 + dogBounce,
          transform: `scale(${finalScale})`,
          zIndex: 10
        }}
      >
        <div
          style={{
            fontSize: 90,
            filter: `drop-shadow(4px 4px 8px rgba(0,0,0,0.3))`,
            transform: `rotate(${Math.sin(frame * 0.2) * 5}deg)`
          }}
        >
          🐕
        </div>
        {/* Dog excitement effect */}
        {frame > 30 && (
          <div
            style={{
              position: 'absolute',
              top: -25,
              right: -25,
              fontSize: 24,
              opacity: Math.abs(Math.sin(frame * 0.3)),
              transform: `rotate(${frame * 2}deg)`
            }}
          >
            ⚡
          </div>
        )}
      </div>

      {/* Ground/grass effect */}
      <div
        style={{
          position: 'absolute',
          bottom: height * 0.2,
          width: '100%',
          height: '100px',
          background: 'linear-gradient(to top, rgba(76, 175, 80, 0.6), transparent)',
          borderRadius: '50% 50% 0 0'
        }}
      />

      {/* Particle effects */}
      <AbsoluteFill>
        {[...Array(6)].map((_, i) => {
          const particleDelay = i * 20;
          const particleOpacity = interpolate(
            frame,
            [particleDelay, particleDelay + 60, particleDelay + 120],
            [0, 1, 0]
          );
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${20 + i * 15}%`,
                top: `${60 + Math.sin(frame * 0.02 + i) * 20}%`,
                width: '8px',
                height: '8px',
                background: 'rgba(255, 255, 255, 0.8)',
                borderRadius: '50%',
                opacity: particleOpacity,
                transform: `translateY(${Math.sin(frame * 0.1 + i) * 30}px)`
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Final catch text */}
      {catchMoment && (
        <div
          style={{
            position: 'absolute',
            bottom: height * 0.15,
            width: '100%',
            textAlign: 'center',
            opacity: interpolate(frame, [300, 330], [0, 1])
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 'bold',
              color: '#FF6B6B',
              textShadow: '3px 3px 6px rgba(0,0,0,0.7)',
              animation: 'pulse 0.5s ease-in-out infinite'
            }}
          >
            GOTCHA! 🎉
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
    </AbsoluteFill>
  );
};


export default MyVideo;
