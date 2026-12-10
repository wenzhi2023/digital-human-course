import {Sequence,useVideoConfig} from 'remotion';
import {Course} from './Course';
import type {Scene,Project} from './types';
import {styleIds,getTheme,type StyleId} from './theme';

const layouts:Scene['layout'][]=['hero','split','focus','wide'];
export const StylePreview=({style='tech'}:{style?:StyleId})=>{
  const config:Project={title:'风格与布局预览',series:`${getTheme(style).name} · 风格预览`,style,duration:16,fps:25,video:'',audio:'',presenterPosition:'50% 50%',scenes:layouts.map((layout,i)=>({id:layout,start:i*4,end:(i+1)*4,layout,kind:layout==='hero'?'hook':layout==='wide'?'limits':'steps',chapter:`0${i+1} / ${['人物大画面','竖框讲解','圆窗主讲','圆窗信息展示'][i]}`,title:layout==='hero'?'一种内容\n多种表达':'把知识，一步一步讲清楚',subtitle:layout==='focus'?'动画是主画面，圆形人物陪伴讲解':'让图形、人物与讲解保持同一节奏',items:layout==='wide'?[{title:'清晰的信息',detail:'图形解释关系',icon:'book',at:.1},{title:'自然的表达',detail:'人物传递情绪',icon:'heart',at:.6}]:[{title:'准备内容',detail:'明确核心知识点',icon:'text',at:.1},{title:'图形讲解',detail:'让关系更直观',icon:'spark',at:.5},{title:'完成表达',detail:'字幕与人物同步',icon:'video',at:.9}]}))};
  return <Course config={config} demo captions={layouts.map((_,i)=>({text:i===2?'动画主画面＋圆形人物小窗，也用于主要讲解':'同步字幕，让每个知识点都更清楚',startMs:i*4000,endMs:(i+1)*4000,timestampMs:null,confidence:null}))}/>;
};
export const AllStylesPreview=()=>{const {fps}=useVideoConfig();return <>{styleIds.map((style,i)=><Sequence key={style} from={i*16*fps} durationInFrames={16*fps}><StylePreview style={style}/></Sequence>)}</>;};
