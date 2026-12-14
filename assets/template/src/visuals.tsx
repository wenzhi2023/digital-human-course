import {useOpening} from './opening';
import {ExtendedVisuals} from './ExtendedVisuals';
import catalog from './component-catalog.json';
import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from './Icon';
import type {Scene} from './types';
import {useTheme,panelStyle} from './theme';
import {layoutGeometry} from './layouts';

export const ease = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const Reveal: React.FC<{at?:number;immediate?:boolean;children:React.ReactNode;style?:React.CSSProperties}> = ({at=0,immediate=false,children,style}) => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const C=useTheme();
  const opening=useOpening(); const ready=opening&&(immediate||at===0); const start=at*fps; const progress=ready?1:interpolate(f,[start,start+C.duration],[0,1],ease);
  const pop=ready?1:spring({frame:Math.max(0,f-start),fps,config:{damping:13,stiffness:180}});
  return <div style={{opacity:progress,translate:`0 ${C.motion==='fade'?0:(1-progress)*(C.motion==='bounce'?48:25)}px`,scale:C.motion==='bounce'?.88+.12*pop:1,rotate:C.motion==='paper'?`${(1-progress)*-2}deg`:undefined,clipPath:C.motion==='draw'?`inset(0 ${(1-progress)*100}% 0 0)`:undefined,...style}}>{children}</div>;
};

export const Backdrop = () => {
  const f=useCurrentFrame();const C=useTheme();
  if(C.id==='minimal')return <div style={{position:'absolute',inset:0,background:C.ink}}><div style={{position:'absolute',left:0,top:0,width:25,height:1080,background:C.cyan}}/><div style={{position:'absolute',right:-150,top:-280,width:1000,height:1000,borderRadius:'50%',border:'1px solid #DDE3EC'}}/><div style={{position:'absolute',right:-70,top:-180,width:800,height:800,borderRadius:'50%',border:'1px solid #E7ECF4'}}/></div>;
  if(C.id==='business')return <div style={{position:'absolute',inset:0,background:'linear-gradient(115deg,#141414,#242017)'}}><div style={{position:'absolute',inset:42,border:'1px solid #CDB17A40'}}/><svg width="1920" height="1080" style={{position:'absolute',opacity:.12}}>{[0,1,2,3,4].map(i=><path key={i} d={`M${1050+i*100} 0 1920 ${400+i*130}`} stroke={C.cyan} strokeWidth="1"/>)}</svg><div style={{position:'absolute',left:105,top:139,width:1710,height:1,background:'#CDB17A55'}}/></div>;
  if(C.id==='warm')return <div style={{position:'absolute',inset:0,background:C.ink,backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 47px,#C6B59422 48px)'}}><div style={{position:'absolute',left:70,top:0,bottom:0,width:2,background:'#C18A7455'}}/><div style={{position:'absolute',width:300,height:110,right:65,top:50,background:'#E6C99535',rotate:'-8deg'}}/><div style={{position:'absolute',right:100,bottom:110,width:240,height:240,borderRadius:'50%',background:'#CE99721A'}}/></div>;
  if(C.id==='whiteboard')return <div style={{position:'absolute',inset:0,background:C.ink,backgroundImage:'radial-gradient(#A2B1A055 1px,transparent 1px)',backgroundSize:'30px 30px'}}><svg width="1920" height="1080" style={{position:'absolute'}}><path d="M50 150Q960 141 1865 151M51 155Q960 146 1864 156" stroke={C.cyan} strokeWidth="1.5" fill="none" opacity=".45"/><path d="M1800 230q60 25 26 80m0 0-10-20m10 20 20-12" stroke={C.gold} strokeWidth="3" fill="none" strokeDasharray="170" strokeDashoffset={Math.max(0,170-f*6)}/></svg></div>;
  if(C.id==='vivid')return <div style={{position:'absolute',inset:0,background:C.ink}}><div style={{position:'absolute',left:-125,top:-140,width:410,height:410,borderRadius:'50%',background:'#FAD94E'}}/><div style={{position:'absolute',right:-210,top:50,width:530,height:530,borderRadius:95,background:'#D8C6FA',rotate:`${15+Math.sin(f/55)*2}deg`}}/><div style={{position:'absolute',left:530,bottom:-260,width:600,height:420,borderRadius:'50%',background:'#F7B3BD'}}/><div style={{position:'absolute',right:75,bottom:90,width:110,height:20,background:C.cyan,rotate:'-25deg'}}/></div>;
  return <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 32% 45%, #123643 0%, #081C29 47%, #040D15 100%)'}}>
    <div style={{position:'absolute',inset:0,opacity:.12,backgroundImage:'linear-gradient(#54828e 1px, transparent 1px),linear-gradient(90deg,#54828e 1px,transparent 1px)',backgroundSize:'90px 90px',maskImage:'linear-gradient(transparent,#000,transparent)'}}/>
    <svg width="1920" height="1080" style={{position:'absolute',opacity:.2}}><ellipse cx="700" cy="650" rx="790" ry="320" fill="none" stroke={C.cyan}/><ellipse cx="700" cy="650" rx="680" ry="270" fill="none" stroke={C.cyan} strokeDasharray="3 25" strokeDashoffset={-f*.4}/></svg>
    {Array.from({length:20},(_,i)=><div key={i} style={{position:'absolute',left:(i*271+60)%1920,top:120+(i*137)%800,width:2,height:2,borderRadius:'50%',background:C.cyan,opacity:.12+.16*(1+Math.sin(f/40+i))/2}}/>)}</div>;
};

const Card: React.FC<{title:string;detail?:string;icon?:string;active?:boolean;children?:React.ReactNode;style?:React.CSSProperties}> = ({title,detail,icon,active=true,children,style}) => {
  const C=useTheme();
  return <div style={{position:'relative',padding:32,...panelStyle(C),...style}}>
    {C.id==='warm'&&<div style={{position:'absolute',width:90,height:22,left:30,top:-10,background:'#D8B67D88',rotate:'-4deg'}}/>}
    {C.id==='business'&&<div style={{position:'absolute',left:0,top:0,bottom:0,width:3,background:C.cyan}}/>}
    {icon&&<div style={{color:active?C.cyan:C.muted,marginBottom:24}}><Icon name={icon} size={54}/></div>}
    <div style={{fontSize:42,fontWeight:C.weight,lineHeight:1.3,fontFamily:C.headingFont}}>{title}</div>
    {detail&&<div style={{fontSize:26,color:C.muted,marginTop:16,lineHeight:1.55}}>{detail}</div>}{children}
  </div>;
};

const Hologram = ({small=false}:{small?:boolean}) => {
  const f=useCurrentFrame();const {fps}=useVideoConfig();const C=useTheme();
  const scan=(f%Math.round(2.8*fps))/(2.8*fps);
  if(C.id!=='tech')return <svg width={small?440:660} height={small?350:500} viewBox="0 0 660 500" fill="none">
    <rect x="140" y="35" width="380" height="420" rx={C.id==='vivid'?70:C.radius} fill={C.panel} stroke={C.line} strokeWidth={C.borderWidth}/>
    <g stroke={C.cyan} strokeWidth={C.id==='whiteboard'?5:4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={C.id==='whiteboard'?1400:undefined} strokeDashoffset={C.id==='whiteboard'?Math.max(0,1400-f*50):undefined}><circle cx="330" cy="155" r="67" fill={C.id==='vivid'?'#FAD94E':C.ink}/><path d="M230 373v-38a100 100 0 0 1 200 0v38M310 148h2m36 0h2m-36 30q16 14 32 0"/></g>
    <path d="M205 402h250" stroke={C.gold} strokeWidth={C.id==='whiteboard'?6:3}/><circle cx="495" cy="75" r="20" fill={C.id==='vivid'?'#F7B3BD':C.cyan}/>
  </svg>;
  return <svg width={small?440:660} height={small?350:500} viewBox="0 0 660 500" fill="none">
    <defs><linearGradient id="beam" x1="330" y1="30" x2="330" y2="430" gradientUnits="userSpaceOnUse"><stop stopColor={C.cyan} stopOpacity=".01"/><stop offset="1" stopColor={C.cyan} stopOpacity=".18"/></linearGradient><radialGradient id="halo"><stop stopColor={C.cyan} stopOpacity=".3"/><stop offset="1" stopColor={C.cyan} stopOpacity="0"/></radialGradient></defs>
    <ellipse cx="330" cy="405" rx="280" ry="85" fill="url(#halo)"/>
    <path d="M250 50H410L540 400H120L250 50Z" fill="url(#beam)"/>
    <ellipse cx="330" cy="410" rx="210" ry="49" stroke={C.cyan} strokeOpacity=".4" strokeWidth="2"/>
    <ellipse cx="330" cy="410" rx="156" ry="31" stroke={C.cyan} strokeWidth="3"/>
    <ellipse cx="330" cy="410" rx="185" ry="40" stroke={C.cyan} strokeWidth="2" strokeDasharray="38 42" strokeDashoffset={-f*1.7}/>
    <g stroke={C.cyan} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="330" cy="132" r="41"/><path d="M330 173v133m-3-111-87 78m93-78 87 78M330 306l-60 91m60-91 60 91"/>
      <circle cx="330" cy="132" r="50" strokeOpacity=".18"/><path d="M310 125h2m36 0h2m-35 20q15 13 30 0" strokeWidth="3"/>
    </g>
    <line x1="190" x2="470" y1={80+scan*310} y2={80+scan*310} stroke={C.cyan} strokeOpacity=".35"/>
    <g stroke={C.gold} strokeOpacity=".7"><path d="M190 92h-30v30m310-30h30v30M190 372h-30v-30m310 30h30v-30"/></g>
    <circle cx="480" cy="240" r="9" fill={C.gold}/><path d="M489 240h76" stroke={C.gold} strokeOpacity=".5"/>
  </svg>;
};

export const SceneVisual = ({scene}:{scene:Scene}) => {
  const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;const C=useTheme();
  const items=scene.items||[];
  if(scene.kind in catalog)return <ExtendedVisuals scene={scene}/>;
  if(scene.kind==='avatar'||scene.kind==='definition') return <div style={{position:'relative',height:490}}>
    <Reveal immediate at={.15} style={{position:'absolute',left:scene.kind==='definition'?10:180,top:-10}}><Hologram/></Reveal>
    {scene.kind==='definition'?<div style={{position:'absolute',left:690,top:30,width:415}}>
      <Reveal at={.4}><div style={{color:C.gold,fontSize:24,letterSpacing:3,marginBottom:30}}>数字化复刻</div></Reveal>
      {items.map((it)=><Reveal key={it.title} at={it.at} style={{display:'flex',alignItems:'center',gap:24,marginBottom:26,padding:'16px 22px',borderBottom:`1px solid ${C.line}`}}><Icon name={it.icon} color={C.cyan} size={42}/><span style={{fontSize:40}}>{it.title}</span><span style={{marginLeft:'auto',color:C.gold,fontSize:30}}>＋</span></Reveal>)}
    </div>:<div style={{position:'absolute',left:0,right:0,bottom:-12,display:'flex',gap:20}}>{items.map((it)=><Reveal key={it.title} at={it.at} style={{flex:1}}><div style={{border:`1px solid ${C.line}`,background:C.panel,padding:'18px 22px',borderRadius:C.radius,display:'flex',alignItems:'center',gap:18,fontSize:32}}><Icon name={it.icon} color={C.cyan} size={36}/>{it.title}</div></Reveal>)}</div>}
  </div>;
  if(scene.kind==='steps') return <div style={{paddingTop:58}}>
    <div style={{display:'flex',gap:26,alignItems:'center'}}>{items.map((it,i)=><React.Fragment key={it.title}><Reveal at={it.at} style={{flex:1}}><Card {...it} style={{height:280}}><div style={{position:'absolute',right:28,top:28,color:C.gold,fontSize:22}}>0{i+1}</div></Card></Reveal>{i<items.length-1&&<Reveal at={(it.at||0)+.6}><div style={{fontSize:44,color:C.gold}}>→</div></Reveal>}</React.Fragment>)}</div>
  </div>;
  if(scene.kind==='uses') return <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:22,paddingTop:18}}>{items.map((it,i)=><Reveal key={it.title} at={it.at} style={{gridColumn:`span ${i<3?2:3}`}}><div style={{height:202,padding:27,...panelStyle(C)}}><div style={{display:'flex',justifyContent:'space-between',color:C.cyan}}><Icon name={it.icon} size={43}/><span style={{fontSize:19,color:C.gold}}>0{i+1}</span></div><div style={{fontSize:35,marginTop:22,fontWeight:600}}>{it.title}</div><div style={{fontSize:24,color:C.muted,marginTop:10}}>{it.detail}</div></div></Reveal>)}</div>;
  if(scene.kind==='compare') return <div style={{paddingTop:38}}>
    <div style={{display:'flex',gap:28}}>{items.map((it,i)=><Reveal key={it.title} at={it.at} style={{flex:1}}><Card title={it.title} icon={it.icon} style={{height:325,borderColor:i?C.cyan:C.line}}><div style={{marginTop:40,fontSize:33,color:i?C.cyan:C.muted}}>{it.detail}</div><div style={{height:5,background:C.line,marginTop:45,borderRadius:10,overflow:'hidden'}}><div style={{height:5,width:`${interpolate(f,[(it.at||0)*fps+15,(it.at||0)*fps+80],[0,100],ease)}%`,background:i?C.cyan:C.muted}}/></div></Card></Reveal>)}</div>
    
  </div>;
  if(scene.kind==='limits') return <div style={{display:'flex',gap:38,paddingTop:35,width:layoutGeometry(scene.layout,scene.geometry).content.width}}>{items.map((it,i)=><Reveal key={it.title} at={it.at} style={{flex:1}}><Card {...it} style={{height:340,padding:45,borderColor:i?C.gold:C.cyan}}></Card></Reveal>)}</div>;
  if(scene.kind==='check') return <div style={{paddingTop:15,display:'flex',flexDirection:'column',gap:23}}>{items.map((it)=><Reveal key={it.title} at={it.at}><div style={{display:'flex',alignItems:'center',gap:28,padding:'26px 30px',...panelStyle(C)}}><Icon name={it.icon} color={C.cyan} size={46}/><div style={{fontSize:35,fontWeight:600,minWidth:175}}>{it.title}</div><div style={{fontSize:27,color:C.muted}}>{it.detail}</div><span style={{marginLeft:'auto',color:C.gold,fontSize:34,opacity:t>(it.at||0)+.4?1:0}}>✓</span></div></Reveal>)}</div>;
  if(scene.kind==='core') return <div style={{paddingTop:30}}>
    <Reveal at={0}><div style={{fontSize:59,color:C.muted}}>{scene.title.split('\n')[0]}</div></Reveal>
    <Reveal immediate at={2.1}><div style={{fontSize:103,fontWeight:700,letterSpacing:-3,marginTop:38}}><span style={{color:C.gold}}>{scene.title.split('\n')[1] || ''}</span></div><div style={{height:5,width:interpolate(f,[2.1*fps,2.8*fps],[0,650],ease),background:C.gold,marginTop:24}}/></Reveal>
    <Reveal at={2.7}><div style={{fontSize:31,color:C.muted,marginTop:40}}>{scene.subtitle}</div></Reveal>
  </div>;
  return null;
};
