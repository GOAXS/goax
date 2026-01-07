import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  // Animation values
  const dougX = interpolate(frame, [0, 450], [-200, width + 100], {
    extrapolateRight: 'clamp'
  });
  
  const cateX = interpolate(frame, [0, 450], [100, width + 300], {
    extrapolateRight: 'clamp'
  });
  
  const dougBounce = Math.sin(frame * 0.5) * 10;
  const cateBounce = Math.sin(frame * 0.4) * 8;
  
  const cloudOpacity = interpolate(frame, [0, 60], [0, 1]);
  const cloud1X = interpolate(frame, [0, 450], [width, -200]);
  const cloud2X = interpolate(frame, [60, 450], [width + 100, -150]);
  
  const titleOpacity = interpolate(frame, [0, 30], [1, 0]);
  const titleScale = interpolate(frame, [0, 30], [1, 0.8]);

  return (
    <div style={{
      width, 
      height, 
      background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Clouds */}
      <div style={{
        position: 'absolute',
        left: cloud1X,
        top: 100,
        width: 120,
        height: 60,
        backgroundColor: 'white',
        borderRadius: '50px',
        opacity: cloudOpacity
      }} />
      
      <div style={{
        position: 'absolute',
        left: cloud2X,
        top: 180,
        width: 80,
        height: 40,
        backgroundColor: 'white',
        borderRadius: '40px',
        opacity: cloudOpacity
      }} />

      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 300,
        background: 'linear-gradient(180deg, #90EE90 0%, #228B22 100%)'
      }} />

      {/* Title */}
      <div style={{
        position: 'absolute',
        top: 100,
        left: '50%',
        transform: `translateX(-50%) scale(${titleScale})`,
        opacity: titleOpacity,
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: 48,
          fontWeight: 'bold',
          color: '#2C3E50',
          margin: 0,
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          DOUG CHASING CATE
        </h1>
      </div>

      {/* Cate (being chased) */}
      <div style={{
        position: 'absolute',
        left: cateX,
        bottom: 400 + cateBounce,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Cate's body */}
        <div style={{
          width: 60,
          height: 80,
          backgroundColor: '#FF69B4',
          borderRadius: '30px',
          position: 'relative',
          border: '3px solid #E91E63'
        }}>
          {/* Arms */}
          <div style={{
            position: 'absolute',
            left: -15,
            top: 20,
            width: 30,
            height: 15,
            backgroundColor: '#FFB6C1',
            borderRadius: '15px',
            transform: 'rotate(-30deg)'
          }} />
          <div style={{
            position: 'absolute',
            right: -15,
            top: 20,
            width: 30,
            height: 15,
            backgroundColor: '#FFB6C1',
            borderRadius: '15px',
            transform: 'rotate(30deg)'
          }} />
        </div>
        
        {/* Cate's head */}
        <div style={{
          width: 50,
          height: 50,
          backgroundColor: '#FFB6C1',
          borderRadius: '50%',
          position: 'relative',
          marginTop: -10,
          border: '2px solid #E91E63'
        }}>
          {/* Hair */}
          <div style={{
            position: 'absolute',
            top: -15,
            left: 10,
            width: 30,
            height: 25,
            backgroundColor: '#8B4513',
            borderRadius: '15px 15px 0 0'
          }} />
          
          {/* Eyes */}
          <div style={{
            position: 'absolute',
            left: 12,
            top: 15,
            width: 8,
            height: 8,
            backgroundColor: 'black',
            borderRadius: '50%'
          }} />
          <div style={{
            position: 'absolute',
            right: 12,
            top: 15,
            width: 8,
            height: 8,
            backgroundColor: 'black',
            borderRadius: '50%'
          }} />
          
          {/* Mouth (worried) */}
          <div style={{
            position: 'absolute',
            left: '50%',
            top: 30,
            transform: 'translateX(-50%)',
            width: 15,
            height: 8,
            border: '2px solid black',
            borderTop: 'none',
            borderRadius: '0 0 15px 15px'
          }} />
        </div>
        
        {/* Legs */}
        <div style={{
          display: 'flex',
          gap: 10,
          marginTop: -5
        }}>
          <div style={{
            width: 15,
            height: 40,
            backgroundColor: '#FFB6C1',
            borderRadius: '8px'
          }} />
          <div style={{
            width: 15,
            height: 40,
            backgroundColor: '#FFB6C1',
            borderRadius: '8px'
          }} />
        </div>
      </div>

      {/* Doug (chaser) */}
      <div style={{
        position: 'absolute',
        left: dougX,
        bottom: 400 + dougBounce,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Doug's body */}
        <div style={{
          width: 70,
          height: 90,
          backgroundColor: '#4169E1',
          borderRadius: '35px',
          position: 'relative',
          border: '3px solid #191970'
        }}>
          {/* Arms (stretched forward) */}
          <div style={{
            position: 'absolute',
            left: -20,
            top: 25,
            width: 40,
            height: 18,
            backgroundColor: '#87CEEB',
            borderRadius: '20px',
            transform: 'rotate(-10deg)'
          }} />
          <div style={{
            position: 'absolute',
            right: -20,
            top: 25,
            width: 40,
            height: 18,
            backgroundColor: '#87CEEB',
            borderRadius: '20px',
            transform: 'rotate(10deg)'
          }} />
        </div>
        
        {/* Doug's head */}
        <div style={{
          width: 55,
          height: 55,
          backgroundColor: '#87CEEB',
          borderRadius: '50%',
          position: 'relative',
          marginTop: -12,
          border: '2px solid #191970'
        }}>
          {/* Hair */}
          <div style={{
            position: 'absolute',
            top: -10,
            left: 5,
            width: 45,
            height: 20,
            backgroundColor: '#8B4513',
            borderRadius: '22px 22px 0 0'
          }} />
          
          {/* Eyes (determined) */}
          <div style={{
            position: 'absolute',
            left: 13,
            top: 18,
            width: 6,
            height: 10,
            backgroundColor: 'black',
            borderRadius: '50%'
          }} />
          <div style={{
            position: 'absolute',
            right: 13,
            top: 18,
            width: 6,
            height: 10,
            backgroundColor: 'black',
            borderRadius: '50%'
          }} />
          
          {/* Mouth (determined) */}
          <div style={{
            position: 'absolute',
            left: '50%',
            top: 35,
            transform: 'translateX(-50%)',
            width: 3,
            height: 8,
            backgroundColor: 'black',
            borderRadius: '3px'
          }} />
        </div>
        
        {/* Legs (running) */}
        <div style={{
          display: 'flex',
          gap: 15,
          marginTop: -8
        }}>
          <div style={{
            width: 18,
            height: 45,
            backgroundColor: '#87CEEB',
            borderRadius: '10px',
            transform: `rotate(${Math.sin(frame * 0.6) * 20}deg)`
          }} />
          <div style={{
            width: 18,
            height: 45,
            backgroundColor: '#87CEEB',
            borderRadius: '10px',
            transform: `rotate(${Math.sin(frame * 0.6 + Math.PI) * 20}deg)`
          }} />
        </div>
      </div>

      {/* Speed lines behind Doug */}
      <div style={{
        position: 'absolute',
        left: dougX - 100,
        bottom: 450,
        opacity: dougX > 0 ? 0.6 : 0
      }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: i * -20,
            top: i * 10,
            width: 30,
            height: 2,
            backgroundColor: 'white',
            borderRadius: '2px',
            transform: `rotate(-15deg)`
          }} />
        ))}
      </div>
    </div>
  );
};


export default MyVideo;
