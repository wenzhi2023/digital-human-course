import {OpeningContext} from './opening';
import React from 'react';
import {AbsoluteFill,Sequence,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Audio,Video} from '@remotion/media';
import type {Caption} from '@remotion/captions';
import projectData from './project.json';
import captionData from './captions.json';
import type {Project,Scene} from './types';
import {Backdrop,Reveal,SceneVisual,ease} from './visuals';
import {ThemeProvider,useTheme,type StyleId} from './theme';
import {layoutGeometry,sectionTop} from './layouts';

export const project=projectData as Project;
const sourceCaptions=captionData as Caption[];

const DemoPerson=()=>{
  const C=useTheme();const f=useCurrentFrame();
  return <div style={{width:'100%',height:'100%',background:C.panel,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden'}}><svg width="100%" height="100%" viewBox="0 0 500 610" preserveAspectRatio="xMidYMid slice"><rect width="500" height="610" fill={C.panel}/><circle cx="250" cy="225" r="100" fill={C.ink} stroke={C.cyan} strokeWidth="4"/><path d="M80 610V475a170 170 0 0 1 340 0v135" fill={C.cyan} opacity=".22"/><path d="M80 610V475a170 170 0 0 1 340 0v135" fill="none" stroke={C.cyan} strokeWidth="4"/><path d="M215 210h5m60 0h5" stroke={C.text} strokeWidth="9" strokeLinecap="round"/><ellipse cx="250" cy="259" rx="22" ry={3+3*Math.sin(f/5)**2} fill={C.text}/><path d="M150 115q100-85 200 0" stroke={C.cyan} strokeWidth="20" fill="none" strokeLinecap="round"/></svg><div style={{position:'absolute',bottom:30,color:C.muted,fontSize:22}}>人物占位示意</div></div>;
};

const Presenter=({config,sceneIndex,demo}:{config:Project;sceneIndex:number;demo:boolean})=>{
  const C=useTheme();const f=useCurrentFrame();const {fps}=useVideoConfig();const scene=config.scenes[sceneIndex];
  const a=layoutGeometry(config.scenes[Math.max(0,sceneIndex-1)].layout,config.scenes[Math.max(0,sceneIndex-1)].geometry).presenter,b=layoutGeometry(scene.layout,scene.geometry).presenter;
  const mix=(key:keyof typeof a)=>interpolate(f,[scene.start*fps,scene.start*fps+13],[a[key],b[key]],ease);
  const circle=['focus','focus-left','wide','custom'].includes(scene.layout);
  return <div style={{position:'absolute',left:mix('left'),top:mix('top'),width:mix('width'),height:mix('height'),borderRadius:circle?mix('radius'):scene.layout==='hero'?mix('radius'):C.radius,overflow:'hidden',boxShadow:scene.layout==='hero'?'none':`0 0 0 ${C.borderWidth}px ${C.line},${C.shadow==='none'?'0 0 0 transparent':C.shadow}`}}>
    {demo?<DemoPerson/>:<Video name="数字人口播（静音，配音另轨）" src={staticFile(config.video)} muted objectFit="cover" premountFor={fps} style={{width:'100%',height:'100%',objectPosition:config.presenterPosition}}/>}
    {!demo&&scene.layout!=='hero'&&<div style={{position:'absolute',bottom:0,left:0,right:0,height:110,background:'linear-gradient(transparent,#06131DCC)'}}/>}
    {!demo&&scene.layout==='split'&&<div style={{position:'absolute',left:22,bottom:20,fontSize:19,color:'#E9F3EF',letterSpacing:3}}>数字人讲解<span style={{marginLeft:12,color:C.cyan}}>●</span></div>}
  </div>;
};

const Highlight=({text}:{text:string})=>{
  const C=useTheme();const keys=['数字人','AI','虚拟真人形象','长相','声音','神态','口播视频','知识科普','企业播报','直播带货','客服讲解','不是万能的','标准化内容','真人出镜','自然流畅','内容本身才是核心'];
  const pattern=new RegExp(`(${keys.sort((a,b)=>b.length-a.length).join('|')})`,'g');
  return <>{text.split(pattern).map((part,i)=><span key={i} style={{color:keys.includes(part)?C.gold:undefined}}>{part}</span>)}</>;
};

const Subtitles=({captions}:{captions:Caption[]})=>{
  const C=useTheme();const f=useCurrentFrame();const {fps}=useVideoConfig();const ms=f/fps*1000;const c=captions.find(c=>ms>=c.startMs&&ms<c.endMs);
  if(!c)return null;
  return <div style={{position:'absolute',left:110,right:110,bottom:76,textAlign:'center'}}><div style={{display:'inline-block',maxWidth:1650,padding:'13px 30px 16px',borderRadius:C.radius,background:C.panel,border:`${C.borderWidth}px solid ${C.line}`,fontSize:43,fontWeight:600,lineHeight:1.35,letterSpacing:1,boxShadow:C.shadow}}><Highlight text={c.text}/></div></div>;
};

export const SceneLayer=({scene}:{scene:Scene})=>{
  const C=useTheme();const f=useCurrentFrame();const {fps}=useVideoConfig();const geometry=layoutGeometry(scene.layout,scene.geometry);
  if(scene.layout==='hero')return <AbsoluteFill>
    <div style={{position:'absolute',inset:0,background:`linear-gradient(90deg,${C.ink}F5 0%,${C.ink}E8 30%,${C.ink}55 53%,transparent 75%),linear-gradient(0deg,${C.ink}CC,transparent 36%)`}}/>
    <Reveal immediate at={.25} style={{position:'absolute',left:112,top:310,width:780}}><div style={{fontSize:25,color:C.gold,letterSpacing:5,marginBottom:35}}>{scene.chapter}</div><div style={{fontSize:92,lineHeight:1.35,fontWeight:C.weight,fontFamily:C.headingFont,whiteSpace:'pre-line',letterSpacing:-2}}>{scene.title.split('\n').map((v,i)=><React.Fragment key={`${v}-${i}`}><span style={{color:i?C.gold:C.text}}>{v}</span>{i<scene.title.split('\n').length-1&&<br/>}</React.Fragment>)}</div><div style={{height:C.id==='whiteboard'?7:4,width:interpolate(f,[.3*fps,1*fps],[0,110],ease),background:C.cyan,marginTop:36}}/><div style={{fontSize:30,color:C.muted,marginTop:30}}>{scene.subtitle}</div></Reveal>
  </AbsoluteFill>;
  return <AbsoluteFill>
    <div data-content-region={scene.layout} style={{position:'absolute',left:geometry.content.left,top:scene.layout==='custom'?geometry.content.top:sectionTop(C.id),width:geometry.content.width}}>
      <Reveal immediate at={.15}><div style={{fontSize:22,color:C.gold,letterSpacing:3,marginBottom:12}}>{scene.chapter}</div></Reveal>
      {scene.kind!=='core'&&<Reveal immediate at={.3}><div style={{fontSize:scene.title.length>17?48:54,lineHeight:1.2,fontWeight:C.weight,fontFamily:C.headingFont,letterSpacing:-1}}>{scene.title}</div><div style={{fontSize:25,color:C.muted,marginTop:10}}>{scene.subtitle}</div></Reveal>}
      <div style={{position:'relative',marginTop:scene.kind==='core'?20:18}}><SceneVisual scene={scene}/></div>
    </div>
    {scene.layout==='split'&&<Reveal at={.8} style={{position:'absolute',left:1320,top:196,color:C.muted,fontSize:19,letterSpacing:4}}>AI PRESENTER / 数字人</Reveal>}
    {scene.layout==='focus'&&<Reveal at={.8} style={{position:'absolute',left:1500,top:495,width:320,textAlign:'center',color:C.muted,fontSize:22}}>跟随讲解 · 看懂原理</Reveal>}
  </AbsoluteFill>;
};

type CourseProps={config?:Project;captions?:Caption[];demo?:boolean;styleOverride?:StyleId};
const CourseInner=({config,captions,demo}:{config:Project;captions:Caption[];demo:boolean})=>{
  const C=useTheme();const f=useCurrentFrame();const {fps}=useVideoConfig();
  const scene=config.scenes.find(s=>f/fps>=s.start&&f/fps<s.end)||config.scenes[config.scenes.length-1];
  if(!scene)return <AbsoluteFill style={{background:C.ink,color:C.text,fontFamily:C.font,justifyContent:'center',alignItems:'center',fontSize:48}}>请先添加分镜与字幕，或打开 StylePreview 查看风格。</AbsoluteFill>;
  const index=config.scenes.indexOf(scene);
  return <AbsoluteFill style={{background:C.ink,color:C.text,fontFamily:C.font,overflow:'hidden'}}>
    <Backdrop/><Presenter config={config} sceneIndex={index} demo={demo}/>
    {/* Scenes are a data-driven template; edit project.json rather than individual generated JSX rows. */}
    {config.scenes.map(s=><Sequence key={s.id} name={`${s.chapter} · ${s.id}`} from={Math.round(s.start*fps)} durationInFrames={Math.round(s.end*fps)-Math.round(s.start*fps)} premountFor={fps}><OpeningContext.Provider value={s.start<5}><SceneLayer scene={s}/></OpeningContext.Provider></Sequence>)}
    <div style={{position:'absolute',left:106,right:105,top:65,padding:'5px 0',background:`${C.ink}E8`,display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:23,letterSpacing:3}}><div style={{display:'flex',alignItems:'center',gap:16}}><div style={{width:30,height:30,border:`${C.borderWidth}px solid ${C.cyan}`,borderRadius:C.id==='vivid'?15:7,rotate:C.id==='business'?'0deg':'45deg',display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:9,height:9,background:C.cyan}}/></div><span>{config.series}</span><span style={{fontSize:15,color:C.muted,letterSpacing:3,marginLeft:12}}>DIGITAL HUMAN</span></div><div style={{color:C.muted,fontSize:19}}><span style={{color:C.gold}}>{String(index+1).padStart(2,'0')}</span> / {String(config.scenes.length).padStart(2,'0')}</div></div>
    <Subtitles captions={captions}/>
    <div style={{position:'absolute',left:108,right:108,bottom:35,height:2,background:C.line}}><div style={{height:'100%',width:`${Math.min(100,f/(config.duration*fps)*100)}%`,background:C.cyan}}/></div>
    {!demo&&<Audio name="原始口播配音" src={staticFile(config.audio)} premountFor={fps}/>}
    {!demo&&config.scenes.filter(s=>s.start>0&&s.kind!=='avatar').map(s=><Sequence key={`sfx-${s.id}`} name="章节轻转场音" from={Math.round(s.start*fps)} durationInFrames={Math.ceil(.3*fps)} premountFor={fps}><Audio src={staticFile('media/transition.wav')} volume={.2} premountFor={fps}/></Sequence>)}
  </AbsoluteFill>;
};
export const Course=({config=project,captions=sourceCaptions,demo=false,styleOverride}:CourseProps)=> <ThemeProvider id={styleOverride||config.style||'tech'} overrides={!config.style&&!styleOverride?{accent:config.accent,gold:config.gold}:undefined}><CourseInner config={config} captions={captions} demo={demo}/></ThemeProvider>;
export const Sample=()=>{const {fps}=useVideoConfig();return <Sequence from={-Math.round((project.sampleStart??15.2)*fps)}><Course/></Sequence>;};
