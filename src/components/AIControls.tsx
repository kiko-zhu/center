import React from 'react';
import { Scissors, Music, Wand2, Video, Image as ImageIcon, Sparkles, Loader2 } from 'lucide-react';
import { Asset } from '../types';
import { cn } from '../lib/utils';

interface AIControlsProps {
  selectedAsset?: Asset;
  onAnalyze: () => void;
  onAutoCut: () => void;
  onGenerateMusic: () => void;
  onAnimate: () => void;
  isAnalyzing: boolean;
  isGenerating: boolean;
}

export const AIControls: React.FC<AIControlsProps> = ({ 
  selectedAsset, 
  onAnalyze, 
  onAutoCut, 
  onGenerateMusic, 
  onAnimate,
  isAnalyzing,
  isGenerating
}) => {
  return (
    <div className="w-80 border-l border-border glass-panel flex flex-col shadow-2xl">
      <div className="p-4 border-b border-border bg-blue-900/30">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">AI 工具箱</h2>
      </div>

      <div className="p-4 space-y-6">
        {/* Analysis Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-tighter">智能分析</h3>
          </div>
          <button 
            disabled={!selectedAsset || isAnalyzing}
            onClick={onAnalyze}
            className="w-full py-3 px-4 rounded-lg bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-3 group border border-white/5 shadow-inner"
          >
            {isAnalyzing ? <Loader2 size={18} className="animate-spin text-primary" /> : <Wand2 size={18} className="group-hover:text-primary transition-colors" />}
            <div className="text-left">
              <div className="text-xs font-semibold">分析内容</div>
              <div className="text-[10px] text-muted-foreground">识别情绪与高光时刻</div>
            </div>
          </button>
          
          <button 
            disabled={!selectedAsset?.analysis || isAnalyzing}
            onClick={onAutoCut}
            className="w-full py-3 px-4 rounded-lg bg-secondary hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-3 group"
          >
            <Scissors size={18} className="group-hover:text-primary transition-colors" />
            <div className="text-left">
              <div className="text-xs font-semibold">自动剪辑</div>
              <div className="text-[10px] text-muted-foreground">提取最佳片段</div>
            </div>
          </button>
        </div>

        {/* Generation Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Music size={16} className="text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-tighter">创意生成</h3>
          </div>
          <button 
            disabled={isGenerating}
            onClick={onGenerateMusic}
            className="w-full py-3 px-4 rounded-lg bg-secondary hover:bg-secondary/80 disabled:opacity-50 transition-all flex items-center gap-3 group"
          >
            {isGenerating ? <Loader2 size={18} className="animate-spin text-primary" /> : <Music size={18} className="group-hover:text-primary transition-colors" />}
            <div className="text-left">
              <div className="text-xs font-semibold">AI 配乐</div>
              <div className="text-[10px] text-muted-foreground">生成匹配的背景音乐</div>
            </div>
          </button>

          <button 
            disabled={!selectedAsset || selectedAsset.type !== 'image' || isGenerating}
            onClick={onAnimate}
            className="w-full py-3 px-4 rounded-lg bg-secondary hover:bg-secondary/80 disabled:opacity-50 transition-all flex items-center gap-3 group"
          >
            <Video size={18} className="group-hover:text-primary transition-colors" />
            <div className="text-left">
              <div className="text-xs font-semibold">图片动画</div>
              <div className="text-[10px] text-muted-foreground">将照片转为 16:9 视频</div>
            </div>
          </button>
        </div>

        {/* Selected Asset Info */}
        {selectedAsset && (
          <div className="mt-auto pt-6 border-t border-border">
            <div className="text-[10px] font-bold text-muted-foreground uppercase mb-2">属性</div>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">类型</span>
                <span className="font-mono">{selectedAsset.type === 'video' ? '视频' : '图片'}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">名称</span>
                <span className="font-mono truncate max-w-[120px]">{selectedAsset.name}</span>
              </div>
              {selectedAsset.analysis && (
                <div className="space-y-1 pt-2">
                  <div className="text-[10px] text-muted-foreground">关键词</div>
                  <div className="flex flex-wrap gap-1">
                    {selectedAsset.analysis.keywords.map(kw => (
                      <span key={kw} className="px-1.5 py-0.5 bg-secondary rounded text-[9px] text-muted-foreground">#{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
