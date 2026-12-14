import {ComponentGallery,ComponentShowcase} from './ComponentGallery';
import {Composition} from 'remotion';
import {Course,Sample,project} from './Course';
import {StylePreview,AllStylesPreview} from './StylePreview';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="DigitalHumanCourse" component={Course} durationInFrames={Math.ceil(project.duration*project.fps)} fps={project.fps} width={1920} height={1080}/>
      <Composition id="StyleSample" component={Sample} durationInFrames={Math.round((project.sampleDuration??17)*project.fps)} fps={project.fps} width={1920} height={1080}/>
      <Composition id="StylePreview" component={StylePreview} durationInFrames={600} fps={25} width={1920} height={1080} defaultProps={{style:"tech"}}/>
      <Composition id="AllStylesPreview" component={AllStylesPreview} durationInFrames={3600} fps={25} width={1920} height={1080}/>
      <Composition id="ComponentGallery" component={ComponentGallery} durationInFrames={3000} fps={25} width={1920} height={1080} defaultProps={{style:"tech",layout:"focus"}}/>
      <Composition id="ComponentShowcase" component={ComponentShowcase} durationInFrames={450} fps={25} width={1920} height={1080}/>
    </>
  );
};
