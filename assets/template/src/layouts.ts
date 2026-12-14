export type Geometry={presenter:{left:number;top:number;width:number;height:number;radius:number};content:{left:number;top:number;width:number;height:number}};
import type {Scene} from './types';
export type Layout = Scene['layout'];
/** Content is reserved separately from the presenter: never place cards under a circular window. */
export const layoutGeometry=(layout:Layout,custom?:Geometry)=>{
  if(layout==='custom'&&custom)return custom;
  if(layout==='split-left')return {presenter:{left:105,top:245,width:500,height:610,radius:28},content:{left:685,top:175,width:1130,height:705}};
  if(layout==='focus-left')return {presenter:{left:105,top:550,width:320,height:320,radius:160},content:{left:490,top:175,width:1330,height:705}};
  if(layout==='hero')return {presenter:{left:0,top:0,width:1920,height:1080,radius:0},content:{left:105,top:175,width:1130,height:705}};
  if(layout==='focus')return {presenter:{left:1500,top:550,width:320,height:320,radius:160},content:{left:105,top:175,width:1330,height:705}};
  if(layout==='wide')return {presenter:{left:1550,top:655,width:250,height:250,radius:125},content:{left:105,top:175,width:1390,height:705}};
  return {presenter:{left:1320,top:245,width:500,height:610,radius:28},content:{left:105,top:175,width:1130,height:705}};
};
