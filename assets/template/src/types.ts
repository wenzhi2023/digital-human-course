export type Item = {title: string; detail?: string; icon?: string; at?: number};
export type Scene = {
  id: string; start: number; end: number;
  layout: 'hero' | 'split' | 'wide';
  kind: 'hook' | 'avatar' | 'definition' | 'steps' | 'uses' | 'compare' | 'limits' | 'check' | 'core' | 'outro';
  chapter: string; title: string; subtitle?: string; items?: Item[];
};
export type Project = {
  title: string; series: string; duration: number; fps: number;
  video: string; audio: string; accent: string; gold: string;
  presenterPosition: string; sampleStart?: number; sampleDuration?: number; scenes: Scene[];
};
