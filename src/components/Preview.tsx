import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Maximize } from 'lucide-react';
import { Asset } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PreviewProps {
  asset?: Asset;
  currentTime: number;
  duration: number;
  onTimeUpdate: (time: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const Preview: React.FC<PreviewProps> = ({ 
  asset, 
  currentTime, 
  duration, 
  onTimeUpdate,
  isPlaying,
  onTogglePlay
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (videoRef.current && asset?.type === 'video') {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime, asset]);

  return (
    <div className="flex-1 flex flex-col bg-blue-950/20 relative overflow-hidden">
      <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-b from-transparent to-primary/20">
        <div className="aspect-video w-full max-w-4xl bg-blue-950 rounded-lg shadow-[0_30px_60px_rgba(0,0,0,0.6)] overflow-hidden relative group border border-primary/20">
          {asset ? (
            asset.type === 'video' ? (
              <video 
                ref={videoRef}
                src={asset.url} 
                className="w-full h-full object-contain"
                onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
              />
            ) : (
              <img src={asset.url} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
            )
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-blue-400/50 space-y-4">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-blue-400/30 flex items-center justify-center">
                <Play size={24} className="ml-1 fill-blue-400/30" />
              </div>
              <p className="text-sm font-mono uppercase tracking-widest font-bold">未选择媒体</p>
            </div>
          )}

          {/* AI Overlay Simulation */}
          <AnimatePresence>
            {asset?.analysis && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-4 left-4 right-4 pointer-events-none"
              >
                <div className="bg-black/60 backdrop-blur-md border border-primary/30 rounded-lg p-3 flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">AI 分析</span>
                      <div className="h-px flex-1 bg-primary/20" />
                    </div>
                    <p className="text-xs text-white/80 line-clamp-1">{asset.analysis.description}</p>
                  </div>
                  <div className="flex gap-1">
                    {asset.analysis.emotions.slice(0, 2).map(emo => (
                      <span key={emo} className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] border border-primary/30">
                        {emo}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="h-16 glass-panel border-t border-border flex items-center px-6 gap-6 z-10">
        <div className="flex items-center gap-4">
          <button className="text-muted-foreground hover:text-foreground transition-colors"><SkipBack size={20} /></button>
          <button 
            onClick={onTogglePlay}
            className="w-10 h-10 rounded-full tech-3d-button flex items-center justify-center text-white transition-colors"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
          </button>
          <button className="text-muted-foreground hover:text-foreground transition-colors"><SkipForward size={20} /></button>
        </div>

        <div className="flex-1 flex items-center gap-4">
          <span className="text-[10px] font-mono text-muted-foreground w-12">
            {Math.floor(currentTime / 60)}:{(currentTime % 60).toFixed(0).padStart(2, '0')}
          </span>
          <div className="flex-1 h-1 bg-secondary rounded-full relative cursor-pointer group">
            <div 
              className="absolute top-0 left-0 h-full bg-primary rounded-full" 
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }} 
            />
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `${(currentTime / (duration || 1)) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-muted-foreground w-12">
             {Math.floor(duration / 60)}:{(duration % 60).toFixed(0).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-4 text-muted-foreground">
          <Volume2 size={20} />
          <Maximize size={20} />
        </div>
      </div>
    </div>
  );
};
