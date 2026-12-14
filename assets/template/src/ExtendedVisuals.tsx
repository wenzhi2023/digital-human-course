import React from 'react';
import {interpolate,useCurrentFrame,useVideoConfig} from 'remotion';
import {useTheme} from './theme';
import type {Scene} from './types';
import catalog from './component-catalog.json';
import {layoutGeometry} from './layouts';
export type ExtendedKind=keyof typeof catalog;
export const ExtendedVisuals=({scene}:{scene:Scene})=>{
 const C=useTheme(),f=useCurrentFrame(),{fps}=useVideoConfig();
 const p=interpolate(f,[0,1.2*fps],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const items=scene.items||[];const n=Math.max(1,items.length),colors=[C.cyan,C.gold,C.muted];
 const val=(i:number)=>items[i]?.value??0;const max=Math.max(1,...items.map(i=>Math.abs(i.value??0)));
 const label=(i:number)=>items[i]?.title||'';
 const text=(x:number,y:number,t:string,size=32,color=C.text)=><text x={x} y={y} textAnchor="middle" fill={color} fontSize={size} fontFamily={C.font}>{t}</text>;
 const rect=(x:number,y:number,w:number,h:number,fill=C.panel)=><rect x={x} y={y} width={w} height={h} rx={C.radius} fill={fill} stroke={C.line} strokeWidth={C.borderWidth}/>;
 const line=(x:number,y:number,xx:number,yy:number)=><path d={`M${x} ${y}L${x+(xx-x)*p} ${y+(yy-y)*p}`} stroke={C.cyan} strokeWidth="4" fill="none"/>;
 const ip=(i:number)=>interpolate(f,[(items[i]?.at??i*.2)*fps,(items[i]?.at??i*.2)*fps+fps*.6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const card=(i:number,x:number,y:number,w=210,h=100)=><g opacity={ip(i)}>{rect(x,y,w,h)}{text(x+w/2,y+h/2+10,label(i),30)}</g>;
 let content:React.ReactNode=null;
 switch(scene.kind){
 case 'bar-chart':content=<>{line(90,380,1040,380)}{items.map((_,i)=><g key={i}><rect x={120+i*900/n} y={370-260*Math.max(0,val(i))/max*p} width={650/n} height={260*Math.max(0,val(i))/max*p} fill={colors[i%3]} rx="6"/>{text(120+i*900/n+325/n,420,label(i),26)}{text(120+i*900/n+325/n,350-260*Math.max(0,val(i))/max*p,String(val(i)),28)}</g>)}</>;break;
 case 'line-chart':{const pts=items.map((_,i)=>`${100+i*900/Math.max(1,n-1)},${370-270*val(i)/max}`).join(' ');content=<>{line(80,380,1040,380)}<polyline points={pts} fill="none" stroke={C.cyan} strokeWidth="6" strokeDasharray="1800" strokeDashoffset={1800*(1-p)}/>{items.map((_,i)=><g key={i}><circle cx={100+i*900/Math.max(1,n-1)} cy={370-270*val(i)/max} r="7" fill={C.gold}/>{text(100+i*900/Math.max(1,n-1),425,label(i),25)}</g>)}</>;break;}
 case 'donut':{const total=items.reduce((a,i)=>a+Math.max(0,i.value??0),0)||1;let start=0;content=<><circle cx="300" cy="235" r="145" stroke={C.line} strokeWidth="52" fill="none"/>{items.map((_,i)=>{const len=Math.max(0,val(i))/total*911;const off=start;start+=len;return <g key={i}><circle cx="300" cy="235" r="145" stroke={colors[i%3]} strokeWidth="52" fill="none" strokeDasharray={`${len*p} 911`} strokeDashoffset={-off} transform="rotate(-90 300 235)"/>{text(785,105+i*65,`${label(i)}  ${val(i)}`,32,colors[i%3])}</g>})}{text(300,245,'占比',42)}</>;break;}
 case 'number':content=<>{text(550,250,String(Math.round(val(0)*p)),150,C.cyan)}{text(550,345,label(0),42)}</>;break;
 case 'progress':content=items.map((_,i)=><g key={i}>{text(180,90+i*95,label(i),30)}{rect(350,55+i*95,650,40)}<rect x="350" y={55+i*95} width={650*Math.min(100,Math.max(0,val(i)))/100*p} height="40" rx="12" fill={C.cyan}/>{text(1000,115+i*95,`${val(i)}%`,25)}</g>);break;
 case 'gauge':content=<><path d="M250 340A300 300 0 0 1 850 340" fill="none" stroke={C.line} strokeWidth="35"/><path d="M250 340A300 300 0 0 1 850 340" fill="none" stroke={C.cyan} strokeWidth="35" strokeDasharray="943" strokeDashoffset={943*(1-p*Math.max(0,Math.min(100,val(0)))/100)}/><path d={`M550 340L${550+220*Math.cos(Math.PI+Math.PI*val(0)/100*p)} ${340+220*Math.sin(Math.PI+Math.PI*val(0)/100*p)}`} stroke={C.gold} strokeWidth="8"/>{text(550,410,`${label(0)} ${val(0)}%`,38)}</>;break;
 case 'battery':content=items.map((_,i)=><g key={i}>{rect(140+i*300,70,150,280)}<rect x={175+i*300} y="50" width="80" height="20" fill={C.line}/><rect x={152+i*300} y={338-250*Math.min(100,Math.max(0,val(i)))/100*p} width="126" height={250*Math.min(100,Math.max(0,val(i)))/100*p} fill={colors[i%3]}/>{text(215+i*300,410,`${label(i)} ${val(i)}%`,30)}</g>);break;
 case 'waveform':content=<>{Array.from({length:60},(_,i)=><rect key={i} x={95+i*15} y={230-(12+65*Math.abs(Math.sin(i*.65+f/8)))} width="7" height={24+130*Math.abs(Math.sin(i*.65+f/8))} fill={i%3?C.cyan:C.gold}/>)}{text(550,390,`${label(0)} · 示意波形（非音频测量）`,32)}</>;break;
 case 'timeline':content=<>{line(100,220,1000,220)}{items.map((_,i)=><g key={i}><circle cx={130+i*850/Math.max(1,n-1)} cy="220" r={12+5*p} fill={C.gold}/>{text(130+i*850/Math.max(1,n-1),i%2?310:150,label(i),30)}</g>)}</>;break;
 case 'cycle':content=<><circle cx="550" cy="230" r="155" stroke={C.line} fill="none" strokeWidth="3" strokeDasharray="10 10" strokeDashoffset={-f}/>{items.map((_,i)=>{const a=i*2*Math.PI/n-Math.PI/2;return <g key={i}>{card(i,550+250*Math.cos(a)-105,230+165*Math.sin(a)-40,210,80)}</g>})}</>;break;
 case 'funnel':case 'pyramid':content=items.map((_,i)=>{const width=scene.kind==='funnel'?900-i*130:300+i*160;const next=scene.kind==='funnel'?width-100:width+120;const y=20+i*85;return <g key={i} opacity={p}><path d={`M${550-width/2} ${y}H${550+width/2}L${550+next/2} ${y+70}H${550-next/2}Z`} fill={C.panel} stroke={colors[i%3]} strokeWidth="3"/>{text(550,y+44,label(i),32)}</g>});break;
 case 'matrix':content=<>{line(550,30,550,430)}{line(80,230,1030,230)}{items.map((_,i)=><g key={i}>{card(i,i%2?610:100,i<2?65:275,380,110)}</g>)}</>;break;
 case 'venn':content=<>{items.slice(0,3).map((_,i)=><g key={i}><circle cx={n===2?420+i*240:400+i*150} cy={i===2?285:190} r={130*p} fill={colors[i%3]} fillOpacity=".18" stroke={colors[i%3]} strokeWidth="3"/>{text(n===2?420+i*240:400+i*150,i===2?330:170,label(i),30)}</g>)}</>;break;
 case 'tree':content=<>{card(0,440,20)}{items.slice(1).map((_,i)=><g key={i}>{line(550,120,140+i*850/Math.max(1,n-2),300)}{card(i+1,35+i*850/Math.max(1,n-2),300,190,100)}</g>)}</>;break;
 case 'network':content=<>{items.map((_,i)=>{const a=i*2*Math.PI/n;const x=550+385*Math.cos(a),y=230+170*Math.sin(a);return <g key={i}>{line(550,225,x,y)}{card(i,x-90,y-40,180,80)}</g>})}{rect(440,170,220,110)}{text(550,235,'核心关系',36)}</>;break;
 case 'stack':content=items.map((_,i)=><g key={i} transform={`translate(${(1-p)*i*50},0)`}><path d={`M160 ${60+i*90}L850 ${30+i*90}L980 ${90+i*90}L290 ${130+i*90}Z`} fill={C.panel} stroke={colors[i%3]} strokeWidth="3"/>{text(560,88+i*90,label(i),32)}</g>);break;
 case 'cards-wall':content=items.map((_,i)=><g key={i}>{card(i,50+i%3*350,20+Math.floor(i/3)*145,320,120)}</g>);break;
 case 'replicate':content=<>{card(0,30,180,230,110)}{line(280,235,440,235)}{items.map((_,i)=><g key={i} transform={`translate(${(1-p)*-200},0)`}>{card(i,490+i%2*280,30+Math.floor(i/2)*135,250,105)}</g>)}</>;break;
 case 'scan':content=<>{rect(300,20,500,390)}<path d="M350 70h80m-80 0v70m400-70h-80m80 0v70M350 350h80m-80 0v-70m400 70h-80m80 0v-70" fill="none" stroke={C.gold} strokeWidth="5"/><rect x="330" y={70+(f%(fps*2))/(fps*2)*280} width="440" height="5" fill={C.cyan}/>{text(550,235,label(0)||'识别区域',42)}{text(550,455,'扫描识别示意',26)}</>;break;
 case 'spotlight':content=items.map((_,i)=><g key={i} opacity={i===Math.floor(f/fps)%n?1:.3}>{card(i,70+i*1000/n,130,850/n,180)}</g>);break;
 case 'balance':{const tilt=(val(1)-val(0))/Math.max(1,max)*12*p;content=<><path d="M550 170v220m-100 0h200" stroke={C.line} strokeWidth="9"/><g transform={`rotate(${tilt} 550 170)`}><path d="M220 170h660M250 170v100m600-100v100" stroke={C.cyan} strokeWidth="6"/>{rect(140,270,240,100)}{rect(730,270,240,100)}{text(260,335,label(0),32)}{text(850,335,label(1),32)}</g>{text(550,440,'权衡示意：倾斜依据输入值',24)}</>;break;}
 case 'slider':content=<>{rect(100,205,900,25)}<circle cx={100+900*Math.min(100,Math.max(0,val(0)))/100*p} cy="217" r="30" fill={C.cyan}/>{text(100,300,label(1)||'起点',30)}{text(1000,300,label(2)||'终点',30)}{text(550,135,`${label(0)} ${val(0)}%`,42)}</>;break;
 case 'before-after':content=<>{rect(60,80,430,270)}{rect(610,80,430,270)}{text(275,160,'之前',28,C.muted)}{text(825,160,'之后',28,C.cyan)}{text(275,250,label(0),40)}{text(825,250,label(1),40)}{line(505,215,590,215)}</>;break;
 case 'calendar':content=<>{rect(100,30,900,385)}<rect x="100" y="30" width="900" height="70" fill={C.cyan}/>{text(550,78,'排期示意',32,C.ink)}{items.map((_,i)=><g key={i}>{rect(125+i%4*220,130+Math.floor(i/4)*130,195,105)}{text(222+i%4*220,160+Math.floor(i/4)*130,`0${i+1}`,22,C.gold)}{text(222+i%4*220,205+Math.floor(i/4)*130,label(i),25)}</g>)}</>;break;
 case 'roadmap':content=<><path d={items.map((_,i)=>`${i?'L':'M'}${130+i*850/Math.max(1,n-1)} ${i%2?120:320}`).join(' ')} fill="none" stroke={C.line} strokeWidth="12" strokeDasharray="1800" strokeDashoffset={1800*(1-p)}/>{items.map((_,i)=>{const x=130+i*850/Math.max(1,n-1),y=i%2?120:320;return <g key={i}><circle cx={x} cy={y} r="20" fill={C.cyan}/>{text(x,y+65,label(i),28)}</g>})}</>;break;
 case 'quote':content=<>{text(180,170,'“',160,C.cyan)}{rect(250,100,730,240)}{(label(0).match(/.{1,16}/gu)||[]).map((part,i)=><g key={i}>{text(615,170+i*55,part,42)}</g>)}{text(830,395,items[0]?.detail||'',28,C.muted)}</>;break;
 case 'equation':content=items.map((_,i)=><g key={i}>{card(i,50+i*355,140,280,160)}{i<n-1&&text(365+i*355,235,i===n-2?'＝':'＋',55,C.gold)}</g>);break;
 case 'ranking':content=[...items].sort((a,b)=>(b.value??0)-(a.value??0)).map((it,i)=><g key={i}>{rect(150,20+i*85,800,68)}{text(205,66+i*85,String(i+1),36,C.gold)}{text(520,66+i*85,it.title,32)}{text(865,66+i*85,String(it.value??0),32,C.cyan)}</g>);break;
 case 'callout':content=<>{rect(300,70,500,300)}<circle cx="550" cy="220" r={70*p} fill="none" stroke={C.gold} strokeWidth="5"/>{items.map((_,i)=><g key={i}>{line(550,220,i%2?930:150,60+i*160)}{text(i%2?930:150,45+i*160,label(i),28)}</g>)}{text(550,240,'局部细节',32)}</>;break;
 }
 const flowing=['timeline','cycle','tree','network','replicate','funnel','stack'].includes(scene.kind);
 const phase=Math.floor(f/(fps*2))%n;
 const detail=items[phase]?.detail;
 const motion=flowing?<g aria-label="关系流动指引">{Array.from({length:5},(_,i)=>{const t=((f/(fps*3)+i/5)%1);const x=scene.kind==='cycle'?550+250*Math.cos(t*Math.PI*2):100+t*900;const y=scene.kind==='cycle'?230+165*Math.sin(t*Math.PI*2):scene.kind==='funnel'?30+t*370:scene.kind==='roadmap'?230+110*Math.sin(t*Math.PI*2):245;return <circle key={i} cx={x} cy={y} r={4+i%2*2} fill={C.gold} opacity={.35+.5*Math.sin(t*Math.PI)}/>;})}</g>:null;
 return <svg width="100%" height={Math.min(scene.layout==='custom'?layoutGeometry(scene.layout,scene.geometry).content.height-170:607,layoutGeometry(scene.layout,scene.geometry).content.width*480/1100)} viewBox="0 0 1100 480" role="img" aria-label={catalog[scene.kind as ExtendedKind]?.name}>{content}{motion}{detail&&text(550,465,detail,24,C.muted)}</svg>;
};
