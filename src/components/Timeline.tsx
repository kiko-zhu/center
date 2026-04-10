import React from 'react';
import { TimelineClip, Asset } from '../types';
import { cn } from '../lib/utils';
import { Music, Video, Clock, Play, Pause } from 'lucide-react';

interface TimelineProps {
  clips: TimelineClip[];
  assets: Asset[];
  musicUrl?: string;
  currentTime: number;
  totalDuration: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const Timeline: React.FC<TimelineProps> = ({ 
  clips, 
  assets, 
  musicUrl, 
  currentTime, 
  totalDuration, 
  onSeek,
  isPlaying,
  onTogglePlay
}) => {
  const pixelsPerSecond = 20;
  const width = totalDuration * pixelsPerSecond;

  const handleTrackClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = x / pixelsPerSecond;
    onSeek(Math.max(0, Math.min(time, totalDuration)));
  };

  return (
    <div className="h-64 glass-panel border-t border-border flex flex-col">
      <div className="h-10 border-b border-border flex items-center px-4 gap-4 bg-white/5">
        <button 
          onClick={onTogglePlay}
          className="w-8 h-8 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center text-primary transition-colors"
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
        </button>
        
        <div 
          className="flex-1 h-full flex items-center gap-4 cursor-pointer"
          onClick={handleTrackClick}
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock size={14} />
            <span className="text-[10px] font-mono">
              {Math.floor(currentTime / 60)}:{(currentTime % 60).toFixed(0).padStart(2, '0')}
            </span>
          </div>
          <div className="flex-1 h-full relative overflow-hidden">
            {/* Time markers */}
            {Array.from({ length: Math.ceil(totalDuration / 5) + 1 }).map((_, i) => (
              <div 
                key={i} 
                className="absolute top-0 h-full border-l border-border/50 flex flex-col justify-end pb-1"
                style={{ left: `${i * 5 * pixelsPerSecond}px` }}
              >
                <span className="text-[8px] text-muted-foreground ml-1">{i * 5}s</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto custom-scrollbar relative">
        <div className="min-w-full h-full p-4 space-y-4" style={{ width: `${width}px` }}>
          {/* Video Track */}
          <div className="h-16 bg-secondary/10 rounded-md relative border border-border/30">
            <div className="absolute left-2 top-2 flex items-center gap-2 text-muted-foreground/50">
              <Video size={12} />
              <span className="text-[9px] font-bold uppercase tracking-tighter">视频轨道</span>
            </div>
            {clips.map(clip => {
              const asset = assets.find(a => a.id === clip.assetId);
              return (
                <div
                  key={clip.id}
                  className="absolute top-0 h-full bg-primary/20 border-x border-primary/40 flex items-center px-2 overflow-hidden group cursor-move"
                  style={{ 
                    left: `${clip.timelineStart * pixelsPerSecond}px`,
                    width: `${clip.duration * pixelsPerSecond}px`
                  }}
                >
                  <div className="flex flex-col">
                    <span className="text-[9px] font-mono truncate text-primary-foreground">{asset?.name}</span>
                    <span className="text-[7px] text-primary/60">{clip.duration.toFixed(1)}秒</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Audio Track */}
          <div className="h-12 bg-secondary/10 rounded-md relative border border-border/30">
            <div className="absolute left-2 top-2 flex items-center gap-2 text-muted-foreground/50">
              <Music size={12} />
              <span className="text-[9px] font-bold uppercase tracking-tighter">音频轨道</span>
            </div>
            {musicUrl && (
              <div 
                className="absolute top-0 h-full bg-emerald-500/20 border-x border-emerald-500/40 flex items-center px-2"
                style={{ left: 0, width: `${totalDuration * pixelsPerSecond}px` }}
              >
                <div className="w-full h-4 flex items-center gap-0.5 opacity-40">
                  {Array.from({ length: 100 }).map((_, i) => (
                    <div 
                      key={i} 
                      className="flex-1 bg-emerald-400" 
                      style={{ height: `${Math.random() * 100}%` }} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Playhead */}
        <div 
          className="absolute top-0 bottom-0 w-px bg-red-500 z-50 pointer-events-none"
          style={{ left: `${currentTime * pixelsPerSecond + 16}px` }}
        >
          <div className="w-3 h-3 bg-red-500 rounded-full -ml-[6px] -mt-1 shadow-lg" />
        </div>
      </div>
    </div>
  );
};
