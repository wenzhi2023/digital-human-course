import React from 'react';
import {AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio, Video} from '@remotion/media';
import type {Caption} from '@remotion/captions';
import projectData from './project.json';
import captionData from './captions.json';
import type {Project, Scene} from './types';
import {Backdrop,C,Reveal,SceneVisual,ease} from './visuals';

export const project = projectData as Project;
const captions = captionData as Caption[];
const font='"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const bounds = (layout:Scene['layout']) => layout==='hero'?{left:0,top:0,width:1920,height:1080,radius:0}:layout==='wide'?{left:1530,top:630,width:265,height:265,radius:150}:{left:1320,top:245,width:500,height:610,radius:28};

const Presenter = () => {
  const f=useCurrentFrame();const {fps}=useVideoConfig();const time=f/fps;
  const i=Math.max(0,project.scenes.findIndex(s=>time>=s.start&&time<s.end));const scene=project.scenes[i];
  const a=bounds(project.scenes[Math.max(0,i-1)].layout),b=bounds(scene.layout);
  const mix=(key:keyof typeof a)=>interpolate(f,[scene.start*fps,scene.start*fps+13],[a[key],b[key]],ease);
  return <div style={{position:'absolute',left:mix('left'),top:mix('top'),width:mix('width'),height:mix('height'),borderRadius:mix('radius'),overflow:'hidden',boxShadow:scene.layout==='hero'?'none':'0 0 0 1px #A7E5DF60, 0 28px 70px #0007'}}>
    <Video name="数字人口播（静音，配音另轨）" src={staticFile(project.video)} muted objectFit="cover" premountFor={fps} style={{width:'100%',height:'100%',objectPosition:project.presenterPosition}}/>
    {scene.layout!=='hero'&&<div style={{position:'absolute',bottom:0,left:0,right:0,height:130,background:'linear-gradient(transparent,#06131DCC)'}}/>}
    {scene.layout==='split'&&<div style={{position:'absolute',left:22,bottom:20,fontSize:19,color:'#E9F3EF',letterSpacing:3}}>数字人讲解<span style={{marginLeft:12,color:C.cyan}}>●</span></div>}
  </div>;
};

const Highlight = ({text}:{text:string}) => {
  const keys=['数字人','AI','虚拟真人形象','长相','声音','神态','口播视频','知识科普','企业播报','直播带货','客服讲解','不是万能的','标准化内容','真人出镜','自然流畅','内容本身才是核心'];
  const pattern=new RegExp(`(${keys.sort((a,b)=>b.length-a.length).join('|')})`,'g');
  return <>{text.split(pattern).map((part,i)=><span key={i} style={{color:keys.includes(part)?C.gold:undefined}}>{part}</span>)}</>;
};

const Subtitles = () => {
  const f=useCurrentFrame();const {fps}=useVideoConfig(); const ms=f/fps*1000;
  const c=captions.find(c=>ms>=c.startMs&&ms<c.endMs);
  if(!c)return null;
  return <div style={{position:'absolute',left:110,right:110,bottom:76,textAlign:'center'}}>
    <div style={{display:'inline-block',maxWidth:1650,padding:'13px 30px 16px',borderRadius:13,background:'#041019DD',border:'1px solid #FFFFFF12',fontSize:43,fontWeight:600,lineHeight:1.35,letterSpacing:1,textShadow:'0 2px 5px #000'}}><Highlight text={c.text}/></div>
  </div>;
};

const SceneLayer = ({scene}:{scene:Scene}) => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  if(scene.layout==='hero')return <AbsoluteFill>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,#04111DF5 0%,#04111DDC 25%,#04111D55 49%,transparent 72%),linear-gradient(0deg,#04111DDD,transparent 36%)'}}/>
    <Reveal at={.25} style={{position:'absolute',left:112,top:310,width:780}}>
      <div style={{fontSize:25,color:C.gold,letterSpacing:5,marginBottom:35}}>{scene.chapter}</div>
      <div style={{fontSize:92,lineHeight:1.35,fontWeight:700,whiteSpace:'pre-line',letterSpacing:-2}}>{scene.title.split('\n').map((v,i)=><React.Fragment key={v}><span style={{color:i?C.gold:C.text}}>{v}</span>{i===0&&<br/>}</React.Fragment>)}</div>
      <div style={{height:4,width:interpolate(f,[.3*fps,1*fps],[0,110],ease),background:C.cyan,marginTop:36}}/>
      <div style={{fontSize:30,color:'#CFD9DB',marginTop:30}}>{scene.subtitle}</div>
    </Reveal>
  </AbsoluteFill>;
  return <AbsoluteFill>
    <div style={{position:'absolute',left:105,top:175,width:scene.layout==='wide'?1640:1130}}>
      <Reveal at={.15}><div style={{fontSize:25,color:C.gold,letterSpacing:3,marginBottom:20}}>{scene.chapter}</div></Reveal>
      {scene.kind!=='core'&&<Reveal at={.3}><div style={{fontSize:scene.title.length>17?59:67,lineHeight:1.3,fontWeight:650,letterSpacing:-1}}>{scene.title}</div><div style={{fontSize:28,color:C.muted,marginTop:18}}>{scene.subtitle}</div></Reveal>}
      <div style={{position:'relative',marginTop:scene.kind==='core'?30:45}}><SceneVisual scene={scene}/></div>
    </div>
    {scene.layout==='split'&&<Reveal at={.8} style={{position:'absolute',left:1320,top:196,color:C.muted,fontSize:19,letterSpacing:4}}>AI PRESENTER / 数字人</Reveal>}
  </AbsoluteFill>;
};

export const Course = () => {
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const scene=project.scenes.find(s=>f/fps>=s.start&&f/fps<s.end)||project.scenes[project.scenes.length-1];
  const index=project.scenes.indexOf(scene);
  return <AbsoluteFill style={{background:C.ink,color:C.text,fontFamily:font,overflow:'hidden'}}>
    <Backdrop/>
    <Presenter/>
    {/* These generated scenes are intentionally edited through project.json as one reusable template. */}
    {project.scenes.map(s=><Sequence key={s.id} name={`${s.chapter} · ${s.id}`} from={Math.round(s.start*fps)} durationInFrames={Math.round(s.end*fps)-Math.round(s.start*fps)} premountFor={fps}><SceneLayer scene={s}/></Sequence>)}
    <div style={{position:'absolute',left:106,right:105,top:70,display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:23,letterSpacing:3}}>
      <div style={{display:'flex',alignItems:'center',gap:16}}><div style={{width:30,height:30,border:`1px solid ${C.cyan}`,borderRadius:7,rotate:'45deg',display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:9,height:9,background:C.cyan}}/></div><span>{project.series}</span><span style={{fontSize:15,color:'#9CB2BB',letterSpacing:3,marginLeft:12}}>DIGITAL HUMAN</span></div>
      <div style={{display:'flex',alignItems:'center',gap:14,color:C.muted,fontSize:19}}><span style={{color:C.gold}}>{String(index+1).padStart(2,'0')}</span><span>/ {String(project.scenes.length).padStart(2,'0')}</span></div>
    </div>
    <Subtitles/>
    <div style={{position:'absolute',left:108,right:108,bottom:35,height:2,background:'#FFFFFF1B'}}><div style={{height:'100%',width:`${Math.min(100,f/(project.duration*fps)*100)}%`,background:C.cyan}}/></div>
    <Audio name="原始口播配音" src={staticFile(project.audio)} premountFor={fps}/>
    {project.scenes.filter(s=>s.start>0&&s.kind!=='avatar').map(s=><Sequence key={`sfx-${s.id}`} name="章节轻转场音" from={Math.round(s.start*fps)} durationInFrames={Math.ceil(.3*fps)} premountFor={fps}><Audio src={staticFile('media/transition.wav')} volume={.2} premountFor={fps}/></Sequence>)}
  </AbsoluteFill>;
};

export const Sample = () => {const {fps}=useVideoConfig();return <Sequence from={-Math.round((project.sampleStart??15.2)*fps)}><Course/></Sequence>;};
