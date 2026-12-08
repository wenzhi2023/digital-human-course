import {Composition} from 'remotion';
import {Course,Sample,project} from './Course';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="DigitalHumanCourse" component={Course} durationInFrames={Math.ceil(project.duration*project.fps)} fps={project.fps} width={1920} height={1080}/>
      <Composition id="StyleSample" component={Sample} durationInFrames={Math.round((project.sampleDuration??17)*project.fps)} fps={project.fps} width={1920} height={1080}/>
    </>
  );
};
