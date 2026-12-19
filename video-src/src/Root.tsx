import { Composition } from 'remotion';
import { FurorVideo } from './Video';
import { TOTAL_FRAMES, FPS } from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition id="ComoTrabajamos" component={FurorVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
