import React from 'react';
import { Composition, registerRoot } from 'remotion';
import Video_20251223_190627 from './Video_20251223_190627';

// Placeholder component - will be replaced by generated videos
const DefaultVideo: React.FC = () => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      backgroundColor: '#1a202c',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 60,
      color: 'white',
      fontWeight: 'bold'
    }}>
      GOAX Video Studio
    </div>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="default"
        component={DefaultVideo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Video_20251223_190627"
        component={Video_20251223_190627}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};

registerRoot(RemotionRoot);
