import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // Animation timings
  const dogRunProgress = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 100 }
  });

  const catRunProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 200, stiffness: 120 }
  });

  const cameraShake = interpolate(
    frame,
    [0, 60, 120, 180, 240, 300, 360, 420, 450],
    [0, 2, -3, 1, -2, 3, -1, 2, 0]
  );

  const titleOpacity = interpolate(frame, [0, 30], [0, 1]);
  const titleScale = spring({
    frame,
    fps,
    config: { damping: 12 }
  });

  // Positions
  const dogX = interpolate(dogRunProgress, [0, 1], [-200, width * 0.6]);
  const dogY = height * 0.7;
  
  const catX = interpolate(catRunProgress, [0, 1], [width * 0.8, width + 100]);
  const catY = height * 0.65;

  const cloudOpacity = interpolate(frame, [0, 450], [0.3, 0.8]);

  return (
    <AbsoluteFill>
      {/* Background */}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)',
          transform: `translate(${cameraShake}px, ${cameraShake * 0.5}px)`
        }}
      />

      {/* Clouds */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          left: '20%',
          width: 120,
          height: 60,
          background: 'white',
          borderRadius: '50px',
          opacity: cloudOpacity,
          transform: `translateX(${interpolate(frame, [0, 450], [0, 50])}px)`
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '15%',
          right: '15%',
          width: 100,
          height: 50,
          background: 'white',
          borderRadius: '40px',
          opacity: cloudOpacity,
          transform: `translateX(${interpolate(frame, [0, 450], [0, -30])}px)`
        }}
      />

      {/* Ground */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '30%',
          background: 'linear-gradient(180deg, #228B22 0%, #006400 100%)'
        }}
      />

      {/* Cat */}
      <div
        style={{
          position: 'absolute',
          left: catX,
          top: catY,
          transform: 'scaleX(-1)',
          filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'
        }}
      >
        {/* Cat Body */}
        <div
          style={{
            width: 80,
            height: 40,
            background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
            borderRadius: '20px',
            position: 'relative'
          }}
        >
          {/* Cat Head */}
          <div
            style={{
              width: 50,
              height: 50,
              background: 'linear-gradient(135deg, #FF6B35, #F7931E)',
              borderRadius: '50%',
              position: 'absolute',
              top: -25,
              left: -10
            }}
          >
            {/* Cat Ears */}
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '15px solid #FF6B35',
                position: 'absolute',
                top: -10,
                left: 5
              }}
            />
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: '15px solid #FF6B35',
                position: 'absolute',
                top: -10,
                right: 5
              }}
            />
            {/* Cat Eyes */}
            <div
              style={{
                width: 8,
                height: 8,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                top: 15,
                left: 10
              }}
            />
            <div
              style={{
                width: 8,
                height: 8,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                top: 15,
                right: 10
              }}
            />
          </div>
          {/* Cat Tail */}
          <div
            style={{
              width: 30,
              height: 8,
              background: '#FF6B35',
              borderRadius: '10px',
              position: 'absolute',
              right: -25,
              top: 5,
              transform: `rotate(${interpolate(frame % 20, [0, 10, 20], [10, -10, 10])}deg)`,
              transformOrigin: 'left center'
            }}
          />
        </div>
      </div>

      {/* Dog */}
      <div
        style={{
          position: 'absolute',
          left: dogX,
          top: dogY,
          filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'
        }}
      >
        {/* Dog Body */}
        <div
          style={{
            width: 100,
            height: 50,
            background: 'linear-gradient(135deg, #8B4513, #A0522D)',
            borderRadius: '25px',
            position: 'relative'
          }}
        >
          {/* Dog Head */}
          <div
            style={{
              width: 60,
              height: 60,
              background: 'linear-gradient(135deg, #8B4513, #A0522D)',
              borderRadius: '50%',
              position: 'absolute',
              top: -30,
              right: -15
            }}
          >
            {/* Dog Ears */}
            <div
              style={{
                width: 20,
                height: 30,
                background: '#654321',
                borderRadius: '50%',
                position: 'absolute',
                top: -5,
                left: -5,
                transform: `rotate(${interpolate(frame % 15, [0, 7, 15], [-20, 0, -20])}deg)`
              }}
            />
            <div
              style={{
                width: 20,
                height: 30,
                background: '#654321',
                borderRadius: '50%',
                position: 'absolute',
                top: -5,
                right: -5,
                transform: `rotate(${interpolate(frame % 15, [0, 7, 15], [20, 0, 20])}deg)`
              }}
            />
            {/* Dog Eyes */}
            <div
              style={{
                width: 10,
                height: 10,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                top: 20,
                left: 12
              }}
            />
            <div
              style={{
                width: 10,
                height: 10,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                top: 20,
                right: 12
              }}
            />
            {/* Dog Nose */}
            <div
              style={{
                width: 6,
                height: 6,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                bottom: 15,
                left: '50%',
                transform: 'translateX(-50%)'
              }}
            />
            {/* Tongue */}
            <div
              style={{
                width: 15,
                height: 8,
                background: '#FF69B4',
                borderRadius: '0 0 8px 8px',
                position: 'absolute',
                bottom: 5,
                left: '50%',
                transform: 'translateX(-50%)',
                animation: `${interpolate(frame % 10, [0, 5, 10], [1, 1.2, 1])} ease-in-out`
              }}
            />
          </div>
          {/* Dog Tail */}
          <div
            style={{
              width: 40,
              height: 10,
              background: '#8B4513',
              borderRadius: '15px',
              position: 'absolute',
              left: -35,
              top: 10,
              transform: `rotate(${interpolate(frame % 12, [0, 6, 12], [20, -5, 20])}deg)`,
              transformOrigin: 'right center'
            }}
          />
        </div>
      </div>

      {/* Motion Lines */}
      {dogRunProgress > 0.1 && (
        <div
          style={{
            position: 'absolute',
            left: dogX - 30,
            top: dogY + 20,
            opacity: interpolate(dogRunProgress, [0.1, 0.8], [1, 0])
          }}
        >
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                width: 20,
                height: 3,
                background: 'rgba(255,255,255,0.7)',
                borderRadius: '2px',
                marginBottom: 5,
                transform: `translateX(${-i * 15}px)`
              }}
            />
          ))}
        </div>
      )}

      {/* Title */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${titleScale})`,
          textAlign: 'center',
          opacity: titleOpacity
        }}
      >
        <h1
          style={{
            fontSize: 48,
            fontWeight: 'bold',
            color: 'white',
            textShadow: '3px 3px 6px rgba(0,0,0,0.5)',
            margin: 0,
            fontFamily: 'Arial, sans-serif'
          }}
        >
          THE CHASE
        </h1>
        <div
          style={{
            fontSize: 24,
            color: 'white',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            marginTop: 10,
            fontFamily: 'Arial, sans-serif'
          }}
        >
          🐕 vs 🐱
        </div>
      </div>

      {/* Dust clouds */}
      {dogRunProgress > 0.3 && (
        <div
          style={{
            position: 'absolute',
            left: dogX - 20,
            top: dogY + 45,
            opacity: interpolate(frame % 20, [0, 10, 20], [0.5, 1, 0.5])
          }}
        >
          <div
            style={{
              width: 30,
              height: 15,
              background: 'rgba(139, 69, 19, 0.3)',
              borderRadius: '50%',
              transform: `scale(${interpolate(frame % 20, [0, 20], [0.5, 2])})`
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};


export default MyVideo;
