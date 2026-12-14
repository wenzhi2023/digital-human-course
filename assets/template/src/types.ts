import type {ExtendedKind} from './ExtendedVisuals';
import type {Geometry} from './layouts';
import type {StyleId} from './theme';
export type Item = {title: string; detail?: string; icon?: string; value?: number; at?: number};
export type Scene = {
  id: string; start: number; end: number;
  layout: 'hero' | 'split' | 'split-left' | 'focus' | 'focus-left' | 'wide' | 'custom';
  kind: 'hook' | 'avatar' | 'definition' | 'steps' | 'uses' | 'compare' | 'limits' | 'check' | 'core' | 'outro' | ExtendedKind;
  geometry?:Geometry; chapter: string; title: string; subtitle?: string; items?: Item[];
};
export type Project = {
  layoutPlan?:{preset:string;switching:'fixed'|'adaptive';geometry?:Geometry}; title: string; series: string; duration: number; fps: number;
  video: string; audio: string; style?: StyleId; accent?: string; gold?: string;
  presenterPosition: string; sampleStart?: number; sampleDuration?: number; scenes: Scene[];
};
