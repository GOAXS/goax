import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

jsx
export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  
  // Animation phases
  const catStartX = interpolate(frame, [0, 180], [width * 0.8, width * 0.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const mouseStartX = interpolate(frame, [0, 180], [width * 0.2, width * 0.6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const catPounceX = interpolate(frame, [180, 240], [catStartX, mouseStartX], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const catPounceY = interpolate(frame, [180, 210, 240], [height * 0.7, height * 0.5, height * 0.7], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const mouseScaredScale = interpolate(frame, [150, 180], [1, 1.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const mouseCaughtOpacity = interpolate(frame, [240, 300], [1, 0.7], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const successOpacity = interpolate(frame, [300, 360], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const backgroundShake = interpolate(frame, [240, 260], [0, 10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });
  
  const catTailWag = Math.sin(frame * 0.3) * 20;
  const mouseEarTwitch = Math.sin(frame * 0.5) * 10;
  
  return (
    <div style={{
      width, 
      height, 
      background: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 50%, #90EE90 100%)',
      position: 'relative',
      overflow: 'hidden',
      transform: `translateX(${Math.sin(backgroundShake * 0.1) * (backgroundShake * 0.5)}px)`
    }}>
      
      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: height * 0.3,
        background: 'linear-gradient(180deg, #8FBC8F 0%, #556B2F 100%)',
        borderRadius: '50% 50% 0 0'
      }} />
      
      {/* Clouds */}
      <div style={{
        position: 'absolute',
        top: height * 0.1,
        left: width * 0.1,
        width: 120,
        height: 60,
        background: 'white',
        borderRadius: '50px',
        opacity: 0.8,
        transform: `translateX(${interpolate(frame, [0, 450], [0, -200])}px)`
      }} />
      
      <div style={{
        position: 'absolute',
        top: height * 0.05,
        right: width * 0.2,
        width: 80,
        height: 40,
        background: 'white',
        borderRadius: '50px',
        opacity: 0.6,
        transform: `translateX(${interpolate(frame, [0, 450], [0, 100])}px)`
      }} />
      
      {/* Mouse */}
      <div style={{
        position: 'absolute',
        left: frame < 240 ? mouseStartX : catPounceX,
        top: height * 0.65,
        transform: `scale(${mouseScaredScale}) translateX(-50%)`,
        opacity: mouseCaughtOpacity
      }}>
        {/* Mouse body */}
        <div style={{
          width: 40,
          height: 25,
          background: '#D3D3D3',
          borderRadius: '50%',
          position: 'relative'
        }}>
          {/* Mouse ears */}
          <div style={{
            position: 'absolute',
            top: -8,
            left: 8,
            width: 12,
            height: 12,
            background: '#D3D3D3',
            borderRadius: '50%',
            transform: `rotate(${mouseEarTwitch}deg)`
          }} />
          <div style={{
            position: 'absolute',
            top: -8,
            right: 8,
            width: 12,
            height: 12,
            background: '#D3D3D3',
            borderRadius: '50%',
            transform: `rotate(${-mouseEarTwitch}deg)`
          }} />
          {/* Mouse tail */}
          <div style={{
            position: 'absolute',
            right: -20,
            top: 8,
            width: 25,
            height: 2,
            background: '#A9A9A9',
            borderRadius: '2px',
            transformOrigin: 'left center',
            transform: `rotate(${Math.sin(frame * 0.2) * 30}deg)`
          }} />
          {/* Mouse eye */}
          <div style={{
            position: 'absolute',
            left: 12,
            top: 8,
            width: 4,
            height: 4,
            background: 'black',
            borderRadius: '50%'
          }} />
        </div>
      </div>
      
      {/* Cat */}
      <div style={{
        position: 'absolute',
        left: frame < 180 ? catStartX : catPounceX,
        top: frame < 180 ? height * 0.7 : catPounceY,
        transform: 'translateX(-50%)'
      }}>
        {/* Cat body */}
        <div style={{
          width: 80,
          height: 50,
          background: 'linear-gradient(135deg, #FF8C00 0%, #FF7F50 100%)',
          borderRadius: '40px',
          position: 'relative'
        }}>
          {/* Cat head */}
          <div style={{
            position: 'absolute',
            left: -25,
            top: -15,
            width: 50,
            height: 45,
            background: 'linear-gradient(135deg, #FF8C00 0%, #FF7F50 100%)',
            borderRadius: '50%'
          }}>
            {/* Cat ears */}
            <div style={{
              position: 'absolute',
              top: -8,
              left: 8,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #FF8C00'
            }} />
            <div style={{
              position: 'absolute',
              top: -8,
              right: 8,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #FF8C00'
            }} />
            {/* Cat eyes */}
            <div style={{
              position: 'absolute',
              left: 12,
              top: 15,
              width: 6,
              height: 8,
              background: '#32CD32',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              right: 12,
              top: 15,
              width: 6,
              height: 8,
              background: '#32CD32',
              borderRadius: '50%'
            }} />
            {/* Cat nose */}
            <div style={{
              position: 'absolute',
              left: '50%',
              top: 25,
              width: 4,
              height: 3,
              background: '#FF69B4',
              borderRadius: '50%',
              transform: 'translateX(-50%)'
            }} />
          </div>
          
          {/* Cat tail */}
          <div style={{
            position: 'absolute',
            right: -35,
            top: 10,
            width: 40,
            height: 8,
            background: 'linear-gradient(90deg, #FF8C00 0%, #FF7F50 100%)',
            borderRadius: '10px',
            transformOrigin: 'left center',
            transform: `rotate(${catTailWag}deg)`
          }} />
          
          {/* Cat legs */}
          <div style={{
            position: 'absolute',
            bottom: -15,
            left: 10,
            width: 8,
            height: 15,
            background: '#FF8C00',
            borderRadius: '4px'
          }} />
          <div style={{
            position: 'absolute',
            bottom: -15,
            left: 25,
            width: 8,
            height: 15,
            background: '#FF8C00',
            borderRadius: '4px'
          }} />
          <div style={{
            position: 'absolute',
            bottom: -15,
            right: 25,
            width: 8,
            height: 15,
            background: '#FF8C00',
            borderRadius: '4px'
          }} />
          <div style={{
            position: 'absolute',
            bottom: -15,
            right: 10,
            width: 8,
            height: 15,
            background: '#FF8C00',
            borderRadius: '4px'
          }} />
        </div>
      </div>
      
      {/* Success text */}
      <div style={{
        position: 'absolute',
        top: '40%',
        left: '50%',
        transform: 'translateX(-50%)',
        opacity: successOpacity,
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: 60,
          color: '#FF4500',
          fontWeight: 'bold',
          margin: 0,
          textShadow: '3px 3px 6px rgba(0,0,0,0.3)',
          transform: `scale(${interpolate(frame, [300, 360], [0.5, 1.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`
        }}>
          CAUGHT!
        </h1>
        <div style={{
          fontSize: 40,
          marginTop: 20
        }}>
          🐱✨
        </div>
      </div>
      
      {/* Sparkle effects */}
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${20 + i * 15}%`,
          top: `${30 + Math.sin(i) * 20}%`,
          fontSize: 30,
          opacity: interpolate(frame, [240 + i * 10, 280 + i * 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          transform: `translateY

export default MyVideo;
