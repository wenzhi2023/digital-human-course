import React from 'react';

const paths: Record<string, React.ReactNode> = {
  mic: <><rect x="18" y="7" width="12" height="23" rx="6"/><path d="M12 24a12 12 0 0 0 24 0M24 36v7m-8 0h16"/></>,
  face: <><circle cx="24" cy="24" r="17"/><path d="M17 20h1m12 0h1M17 29q7 8 14 0"/></>,
  video: <><rect x="5" y="12" width="27" height="25" rx="5"/><path d="m32 21 11-7v22l-11-7"/></>,
  text: <><rect x="10" y="5" width="28" height="38" rx="4"/><path d="M17 15h14M17 23h14M17 31h9"/></>,
  person: <><circle cx="24" cy="14" r="8"/><path d="M10 42v-7a14 14 0 0 1 28 0v7M17 35v8m14-8v8"/></>,
  book: <><path d="M24 12Q14 5 5 10v29q9-5 19 2 10-7 19-2V10q-9-5-19 2v29M11 17l7 2m-7 5 7 2m12-7 7-2m-7 9 7-2"/></>,
  building: <><path d="M10 43V6h28v37M18 13h2m8 0h2m-12 8h2m8 0h2m-12 8h2m8 0h2M21 43v-7h6v7M5 43h38"/></>,
  bag: <><path d="M9 16h30l3 27H6l3-27ZM17 18v-8a7 7 0 0 1 14 0v8"/></>,
  chat: <><path d="M40 31a6 6 0 0 1-6 6H19L8 44V13a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v18Z"/><path d="M16 17h16m-16 8h11"/></>,
  heart: <path d="M24 41 7 24C-5 9 15-2 24 12 33-2 53 9 41 24L24 41Z"/>,
  camera: <><rect x="5" y="13" width="38" height="28" rx="5"/><circle cx="24" cy="27" r="8"/><path d="m14 13 4-7h12l4 7"/></>,
  check: <><circle cx="24" cy="24" r="18"/><path d="m14 24 7 7 14-15"/></>,
  spark: <><path d="m24 3 5 15 15 6-15 6-5 15-5-15-15-6 15-6 5-15Z"/></>,
};
export const Icon = ({name='spark',size=48,color='currentColor'}:{name?: string;size?:number;color?:string}) => <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.spark}</svg>;
