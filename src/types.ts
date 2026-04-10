export interface Asset {
  id: string;
  type: 'video' | 'image';
  url: string;
  name: string;
  duration?: number; // in seconds
  analysis?: AssetAnalysis;
}

export interface AssetAnalysis {
  description: string;
  emotions: string[];
  highlights: Highlight[];
  keywords: string[];
}

export interface Highlight {
  start: number;
  end: number;
  score: number;
  reason: string;
}

export interface TimelineClip {
  id: string;
  assetId: string;
  startOffset: number; // start time within the asset
  duration: number;
  timelineStart: number; // start time on the timeline
}

export interface Project {
  id: string;
  name: string;
  assets: Asset[];
  timeline: TimelineClip[];
  musicUrl?: string;
  lyrics?: string;
}
