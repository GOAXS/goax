import React from 'react';
import {Composition} from 'remotion';
import Video20251224033934 from './Video20251224033934';
import Video20251224032743 from './Video20251224032743';
import Video20251224030333 from './Video20251224030333';
import Video20251224024742 from './Video20251224024742';
import Video20251224023430 from './Video20251224023430';
import Video20251224022217 from './Video20251224022217';
import TestChart from './TestChart';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="test-chart" component={TestChart} durationInFrames={450} fps={30} width={1920} height={1080} />
    
			<Composition id="video-20251224022217" component={Video20251224022217} durationInFrames={900} fps={30} width={1920} height={1080} />
		
			<Composition id="video-20251224023430" component={Video20251224023430} durationInFrames={900} fps={30} width={1920} height={1080} />
		
			<Composition id="video-20251224024742" component={Video20251224024742} durationInFrames={900} fps={30} width={1920} height={1080} />
		
			<Composition id="video-20251224030333" component={Video20251224030333} durationInFrames={900} fps={30} width={1920} height={1080} />
		
			<Composition id="video-20251224032743" component={Video20251224032743} durationInFrames={900} fps={30} width={1920} height={1080} />
		
			<Composition id="video-20251224033934" component={Video20251224033934} durationInFrames={900} fps={30} width={1920} height={1080} />
		</>
  );
};
