import React,{createContext,useContext} from 'react';
import presets from './styles.json';
export type StyleId = keyof typeof presets;
export const styleIds = Object.keys(presets) as StyleId[];
export type Theme = (typeof presets)['tech'] & {id:StyleId;cyan:string;gold:string};
export const getTheme = (id:StyleId='tech',overrides?:{accent?:string;gold?:string}):Theme => {
  const selected=presets[id] || presets.tech;
  return {...selected,id:presets[id]?id:'tech',cyan:overrides?.accent||selected.accent,gold:overrides?.gold||selected.highlight};
};
const ThemeContext=createContext<Theme>(getTheme());
export const ThemeProvider:React.FC<{id?:StyleId;overrides?:{accent?:string;gold?:string};children:React.ReactNode}>=({id='tech',overrides,children})=><ThemeContext.Provider value={getTheme(id,overrides)}>{children}</ThemeContext.Provider>;
export const useTheme=()=>useContext(ThemeContext);
export const panelStyle=(theme:Theme):React.CSSProperties=>({background:theme.panel,border:`${theme.borderWidth}px ${theme.id==='whiteboard'?'dashed':'solid'} ${theme.line}`,borderRadius:theme.radius,boxShadow:theme.shadow});
