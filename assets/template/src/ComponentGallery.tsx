import {Sequence,useVideoConfig} from 'remotion';
import {Course} from './Course';
import catalog from './component-catalog.json';
import type {ExtendedKind} from './ExtendedVisuals';
import type {Project,Scene} from './types';
import type {StyleId} from './theme';
export const componentKinds=Object.keys(catalog) as ExtendedKind[];
export const ComponentGallery=({style='tech',layout='focus'}:{style?:StyleId;layout?:Scene['layout']})=>{
 const config:Project={title:'动画组件目录',series:'动画组件 · 演示数据',style,duration:componentKinds.length*4,fps:25,video:'',audio:'',presenterPosition:'50% 50%',scenes:componentKinds.map((kind,i)=>({id:kind,start:i*4,end:(i+1)*4,layout,kind,chapter:`${catalog[kind].category} / ${kind}`,title:catalog[kind].name,subtitle:'演示数据与示意图，不代表真实结论',items:Array.from({length:catalog[kind].maxItems},(_,j)=>({title:`项目${j+1}`,detail:'示例说明',value:[30,60,90,45,70,55][j%6],at:j*.15}))}))};
 return <Course config={config} demo captions={[]}/>;
};

export const ComponentShowcase=()=>{const {fps}=useVideoConfig();const selected:ExtendedKind[]=["bar-chart","cycle","tree","replicate","balance","callout"];return <>{selected.map((kind,i)=><Sequence key={kind} from={i*3*fps} durationInFrames={3*fps}><Sequence from={-componentKinds.indexOf(kind)*4*fps}><ComponentGallery/></Sequence></Sequence>)}</>;};
