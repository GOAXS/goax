import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

jsx
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // Animation phases
  const catWalkPhase = interpolate(frame, [0, 180], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const chasePhase = interpolate(frame, [180, 360], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const catchPhase = interpolate(frame, [360, 450], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Cat animations
  const catX = interpolate(frame, [0, 180, 360, 450], [-200, width * 0.3, width * 0.7, width * 0.75]);
  const catY = interpolate(frame, [0, 180, 300, 360, 450], [height * 0.7, height * 0.7, height * 0.65, height * 0.7, height * 0.7]);
  
  const catScale = spring({
    frame: frame - 360,
    fps,
    config: { damping: 10, stiffness: 100 }
  });
  const catPounceScale = interpolate(catScale, [0, 1], [1, 1.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Mouse animations
  const mouseX = interpolate(frame, [0, 120, 180, 300, 360], [width * 0.8, width * 0.6, width * 0.5, width * 0.9, width * 0.8]);
  const mouseY = interpolate(frame, [0, 180, 360], [height * 0.75, height * 0.75, height * 0.75]);
  
  const mouseShake = Math.sin(frame * 0.8) * (chasePhase * 5);
  const mousePanic = interpolate(chasePhase, [0.5, 1], [0, 10], { extrapolateLeft: 'clamp' });

  // Background elements
  const bgShake = catchPhase > 0 ? Math.sin(frame * 2) * 5 : 0;

  return (
    <div 
      style={{
        width, 
        height, 
        background: 'linear-gradient(135deg, #87CEEB 0%, #90EE90 50%, #DEB887 100%)',
        position: 'relative',
        overflow: 'hidden',
        transform: `translateX(${bgShake}px)`,
      }}
    >
      {/* Floor */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: height * 0.3,
          background: 'linear-gradient(to bottom, #8B4513, #654321)',
          borderRadius: '50% 50% 0 0',
        }}
      />

      {/* Furniture (mousehole) */}
      <div
        style={{
          position: 'absolute',
          left: width * 0.05,
          bottom: height * 0.3,
          width: 60,
          height: 40,
          backgroundColor: '#444',
          borderRadius: '30px 30px 0 0',
        }}
      />

      {/* Cat */}
      <div
        style={{
          position: 'absolute',
          left: catX,
          top: catY,
          transform: `scale(${frame > 360 ? catPounceScale : 1})`,
          fontSize: 80,
          transition: 'all 0.1s ease',
        }}
      >
        🐱
        {/* Cat tail animation */}
        <div
          style={{
            position: 'absolute',
            right: -20,
            top: 10,
            fontSize: 30,
            transform: `rotate(${Math.sin(frame * 0.3) * 30}deg)`,
            transformOrigin: 'left center',
          }}
        >
          🟫
        </div>
      </div>

      {/* Mouse */}
      <div
        style={{
          position: 'absolute',
          left: mouseX + mouseShake,
          top: mouseY + mousePanic * Math.sin(frame * 0.5),
          fontSize: 40,
          transform: `scaleX(${mouseX > width * 0.6 ? -1 : 1})`,
          opacity: catchPhase > 0.8 ? 0 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        🐭
      </div>

      {/* Dust clouds during chase */}
      {chasePhase > 0.3 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: catX - 50,
              top: catY + 60,
              fontSize: 30,
              opacity: 0.7,
              animation: `dust 0.5s infinite`,
            }}
          >
            💨
          </div>
          <div
            style={{
              position: 'absolute',
              left: mouseX - 30,
              top: mouseY + 40,
              fontSize: 20,
              opacity: 0.6,
            }}
          >
            💨
          </div>
        </>
      )}

      {/* Success stars */}
      {catchPhase > 0.5 && (
        <>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: catX + (i - 2) * 40,
                top: catY - 50 + Math.sin(frame * 0.2 + i) * 20,
                fontSize: 40,
                opacity: interpolate(catchPhase, [0.5, 1], [0, 1]),
              }}
            >
              ⭐
            </div>
          ))}
        </>
      )}

      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: 50,
          width: '100%',
          textAlign: 'center',
          fontSize: 60,
          fontWeight: 'bold',
          color: '#FF6B6B',
          textShadow: '3px 3px 0px #000',
          transform: `scale(${1 + Math.sin(frame * 0.1) * 0.1})`,
        }}
      >
        🐱 CAT CHASE! 🐭
      </div>

      {/* Victory text */}
      {catchPhase > 0.7 && (
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            width: '100%',
            textAlign: 'center',
            fontSize: 50,
            fontWeight: 'bold',
            color: '#FFD700',
            textShadow: '2px 2px 0px #000',
            opacity: interpolate(catchPhase, [0.7, 1], [0, 1]),
          }}
        >
          GOTCHA! 🎉
        </div>
      )}
    </div>
  );
};


export default MyVideo;
