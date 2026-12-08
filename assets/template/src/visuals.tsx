import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from './Icon';
import type {Scene} from './types';
import theme from './project.json';

export const C = {ink:'#06131D', panel:'#102631', line:'#274550', text:'#F2F6F4', muted:'#9CB2BB', cyan:theme.accent, gold:theme.gold};
export const ease = {extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const Reveal: React.FC<{at?:number;children:React.ReactNode;style?:React.CSSProperties}> = ({at=0,children,style}) => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  return <div style={{opacity:interpolate(f,[at*fps,at*fps+12],[0,1],ease),translate:`0 ${interpolate(f,[at*fps,at*fps+16],[25,0],ease)}px`,...style}}>{children}</div>;
};

export const Backdrop = () => {
  const f=useCurrentFrame();
  return <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 32% 45%, #123643 0%, #081C29 47%, #040D15 100%)'}}>
    <div style={{position:'absolute',inset:0,opacity:.12,backgroundImage:'linear-gradient(#54828e 1px, transparent 1px),linear-gradient(90deg,#54828e 1px,transparent 1px)',backgroundSize:'90px 90px',maskImage:'linear-gradient(transparent,#000,transparent)'}}/>
    <svg width="1920" height="1080" style={{position:'absolute',opacity:.2}}>
      <ellipse cx="700" cy="650" rx="790" ry="320" fill="none" stroke={C.cyan} strokeWidth="1"/>
      <ellipse cx="700" cy="650" rx="680" ry="270" fill="none" stroke={C.cyan} strokeWidth="1" strokeDasharray="3 25" strokeDashoffset={-f*.4}/>
    </svg>
    {Array.from({length:20},(_,i)=><div key={i} style={{position:'absolute',left:(i*271+60)%1920,top:120+(i*137)%800,width:i%3===0?3:2,height:i%3===0?3:2,borderRadius:'50%',background:C.cyan,opacity:.12+.16*(1+Math.sin(f/40+i))/2}}/>)}
  </div>;
};

const Card: React.FC<{title:string;detail?:string;icon?:string;active?:boolean;children?:React.ReactNode;style?:React.CSSProperties}> = ({title,detail,icon,active=true,children,style}) => <div style={{position:'relative',padding:32,borderRadius:22,border:`1px solid ${active?'#437675':C.line}`,background:'linear-gradient(135deg,#15313CD9,#0A1C27EB)',boxShadow:'0 18px 50px #00000020',...style}}>
  {icon&&<div style={{color:active?C.cyan:C.muted,marginBottom:24}}><Icon name={icon} size={54}/></div>}
  <div style={{fontSize:42,fontWeight:650,lineHeight:1.3}}>{title}</div>
  {detail&&<div style={{fontSize:26,color:C.muted,marginTop:16,lineHeight:1.55}}>{detail}</div>}
  {children}
</div>;

const Hologram = ({small=false}:{small?:boolean}) => {
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const scan=(f%Math.round(2.8*fps))/(2.8*fps);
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
  const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;
  const items=scene.items||[];
  if(scene.kind==='avatar'||scene.kind==='definition') return <div style={{position:'relative',height:490}}>
    <Reveal at={.15} style={{position:'absolute',left:scene.kind==='definition'?10:180,top:-10}}><Hologram/></Reveal>
    {scene.kind==='definition'?<div style={{position:'absolute',left:690,top:30,width:415}}>
      <Reveal at={.4}><div style={{color:C.gold,fontSize:24,letterSpacing:3,marginBottom:30}}>数字化复刻</div></Reveal>
      {items.map((it)=><Reveal key={it.title} at={it.at} style={{display:'flex',alignItems:'center',gap:24,marginBottom:26,padding:'16px 22px',borderBottom:`1px solid ${C.line}`}}><Icon name={it.icon} color={C.cyan} size={42}/><span style={{fontSize:40}}>{it.title}</span><span style={{marginLeft:'auto',color:C.gold,fontSize:30}}>＋</span></Reveal>)}
    </div>:<div style={{position:'absolute',left:0,right:0,bottom:-12,display:'flex',gap:20}}>{items.map((it)=><Reveal key={it.title} at={it.at} style={{flex:1}}><div style={{border:`1px solid ${C.line}`,background:'#102B36',padding:'18px 22px',borderRadius:15,display:'flex',alignItems:'center',gap:18,fontSize:32}}><Icon name={it.icon} color={C.cyan} size={36}/>{it.title}</div></Reveal>)}</div>}
  </div>;
  if(scene.kind==='steps') return <div style={{paddingTop:58}}>
    <div style={{display:'flex',gap:26,alignItems:'center'}}>{items.map((it,i)=><React.Fragment key={it.title}><Reveal at={it.at} style={{flex:1}}><Card {...it} style={{height:280}}><div style={{position:'absolute',right:28,top:28,color:C.gold,fontSize:22}}>0{i+1}</div></Card></Reveal>{i<items.length-1&&<Reveal at={(it.at||0)+.6}><div style={{fontSize:44,color:C.gold}}>→</div></Reveal>}</React.Fragment>)}</div>
  </div>;
  if(scene.kind==='uses') return <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:22,paddingTop:18}}>{items.map((it,i)=><Reveal key={it.title} at={it.at} style={{gridColumn:`span ${i<3?2:3}`}}><div style={{height:202,padding:27,border:`1px solid ${C.line}`,borderRadius:20,background:'#102833'}}><div style={{display:'flex',justifyContent:'space-between',color:C.cyan}}><Icon name={it.icon} size={43}/><span style={{fontSize:19,color:C.gold}}>0{i+1}</span></div><div style={{fontSize:35,marginTop:22,fontWeight:600}}>{it.title}</div><div style={{fontSize:24,color:C.muted,marginTop:10}}>{it.detail}</div></div></Reveal>)}</div>;
  if(scene.kind==='compare') return <div style={{paddingTop:38}}>
    <div style={{display:'flex',gap:28}}>{items.map((it,i)=><Reveal key={it.title} at={it.at} style={{flex:1}}><Card title={it.title} icon={it.icon} style={{height:325,borderColor:i?C.cyan:C.line}}><div style={{marginTop:40,fontSize:33,color:i?C.cyan:C.muted}}>{it.detail}</div><div style={{height:5,background:'#263E48',marginTop:45,borderRadius:10,overflow:'hidden'}}><div style={{height:5,width:`${interpolate(f,[(it.at||0)*fps+15,(it.at||0)*fps+80],[0,100],ease)}%`,background:i?C.cyan:C.muted}}/></div></Card></Reveal>)}</div>
    
  </div>;
  if(scene.kind==='limits') return <div style={{display:'flex',gap:38,paddingTop:35,width:1390}}>{items.map((it,i)=><Reveal key={it.title} at={it.at} style={{flex:1}}><Card {...it} style={{height:340,padding:45,borderColor:i?C.gold:C.cyan}}></Card></Reveal>)}</div>;
  if(scene.kind==='check') return <div style={{paddingTop:15,display:'flex',flexDirection:'column',gap:23}}>{items.map((it)=><Reveal key={it.title} at={it.at}><div style={{display:'flex',alignItems:'center',gap:28,padding:'26px 30px',border:`1px solid ${C.line}`,background:'#102833',borderRadius:18}}><Icon name={it.icon} color={C.cyan} size={46}/><div style={{fontSize:35,fontWeight:600,minWidth:175}}>{it.title}</div><div style={{fontSize:27,color:C.muted}}>{it.detail}</div><span style={{marginLeft:'auto',color:C.gold,fontSize:34,opacity:t>(it.at||0)+.4?1:0}}>✓</span></div></Reveal>)}</div>;
  if(scene.kind==='core') return <div style={{paddingTop:30}}>
    <Reveal at={0}><div style={{fontSize:59,color:C.muted}}>{scene.title.split('\n')[0]}</div></Reveal>
    <Reveal at={2.1}><div style={{fontSize:103,fontWeight:700,letterSpacing:-3,marginTop:38}}><span style={{color:C.gold}}>{scene.title.split('\n')[1] || ''}</span></div><div style={{height:5,width:interpolate(f,[2.1*fps,2.8*fps],[0,650],ease),background:C.gold,marginTop:24}}/></Reveal>
    <Reveal at={2.7}><div style={{fontSize:31,color:C.muted,marginTop:40}}>{scene.subtitle}</div></Reveal>
  </div>;
  return null;
};
