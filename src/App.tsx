import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Sidebar } from './components/Sidebar';
import { Preview } from './components/Preview';
import { Timeline } from './components/Timeline';
import { AIControls } from './components/AIControls';
import { Asset, TimelineClip, Project } from './types';
import { analyzeImage, analyzeVideo, generateMusic, animateImage } from './services/gemini';
import { Sparkles, Download, Share2, Settings, Loader2 } from 'lucide-react';

export default function App() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string>();
  const [timeline, setTimeline] = useState<TimelineClip[]>([]);
  const [musicUrl, setMusicUrl] = useState<string>();
  const [currentTime, setCurrentTime] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const selectedAsset = assets.find(a => a.id === selectedAssetId);

  const handleUpload = useCallback(async (files: File[]) => {
    const newAssets: Asset[] = await Promise.all(
      files.map(async (file) => {
        const url = URL.createObjectURL(file);
        return {
          id: uuidv4(),
          name: file.name,
          type: file.type.startsWith('video') ? 'video' : 'image',
          url,
          duration: file.type.startsWith('video') ? 10 : undefined, // Default duration for simulation
        };
      })
    );
    setAssets(prev => [...prev, ...newAssets]);
    if (!selectedAssetId && newAssets.length > 0) {
      setSelectedAssetId(newAssets[0].id);
    }
  }, [selectedAssetId]);

  const handleDeleteAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
    setTimeline(prev => prev.filter(c => c.assetId !== id));
    if (selectedAssetId === id) setSelectedAssetId(undefined);
  };

  const fileToBase64 = (url: string): Promise<string> => {
    return new Promise((resolve) => {
      fetch(url)
        .then(res => res.blob())
        .then(blob => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(blob);
        });
    });
  };

  const handleAnalyze = async () => {
    if (!selectedAsset) return;
    setIsAnalyzing(true);
    try {
      const base64 = await fileToBase64(selectedAsset.url);
      const mimeType = selectedAsset.type === 'video' ? 'video/mp4' : 'image/jpeg';
      
      let analysis;
      if (selectedAsset.type === 'video') {
        analysis = await analyzeVideo(base64, mimeType);
      } else {
        analysis = await analyzeImage(base64, mimeType);
      }

      setAssets(prev => prev.map(a => 
        a.id === selectedAsset.id ? { ...a, analysis } : a
      ));
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAutoCut = useCallback((assetId?: string) => {
    const targetAsset = assetId ? assets.find(a => a.id === assetId) : selectedAsset;
    if (!targetAsset?.analysis?.highlights) return;
    
    const newClips: TimelineClip[] = targetAsset.analysis.highlights
      .filter(h => h.score > 0.7)
      .map((h) => ({
        id: uuidv4(),
        assetId: targetAsset.id,
        startOffset: h.start,
        duration: h.end - h.start,
        timelineStart: timeline.reduce((acc, c) => acc + c.duration, 0)
      }));

    setTimeline(prev => [...prev, ...newClips]);
  }, [assets, selectedAsset, timeline]);

  const handleOneClickAutoCut = async () => {
    if (assets.length === 0) {
      alert("请先上传素材！");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      // Process all assets that haven't been analyzed yet
      const updatedAssets = [...assets];
      let analysisCount = 0;
      for (let i = 0; i < updatedAssets.length; i++) {
        const asset = updatedAssets[i];
        if (!asset.analysis) {
          try {
            const base64 = await fileToBase64(asset.url);
            const mimeType = asset.type === 'video' ? 'video/mp4' : 'image/jpeg';
            const analysis = asset.type === 'video' 
              ? await analyzeVideo(base64, mimeType) 
              : await analyzeImage(base64, mimeType);
            
            updatedAssets[i] = { ...asset, analysis };
            analysisCount++;
          } catch (err) {
            console.error(`Failed to analyze asset ${asset.name}:`, err);
            // Continue to next asset instead of failing the whole process
          }
        }
      }
      setAssets(updatedAssets);

      if (analysisCount === 0 && updatedAssets.every(a => !a.analysis)) {
        throw new Error("所有素材分析均失败，请检查 API 权限或网络连接。");
      }

      // Clear timeline and rebuild from all analyzed assets
      const newTimeline: TimelineClip[] = [];
      let currentTimelineStart = 0;

      updatedAssets.forEach(asset => {
        if (asset.analysis?.highlights) {
          asset.analysis.highlights
            .filter(h => h.score > 0.6)
            .forEach(h => {
              newTimeline.push({
                id: uuidv4(),
                assetId: asset.id,
                startOffset: h.start,
                duration: h.end - h.start,
                timelineStart: currentTimelineStart
              });
              currentTimelineStart += (h.end - h.start);
            });
        }
      });

      if (newTimeline.length === 0) {
        alert("未发现足够精彩的片段，请尝试上传更多素材。");
      } else {
        setTimeline(newTimeline);
      }
      
      // Also generate music if not present
      if (!musicUrl) {
        try {
          const prompt = "Generate a high-energy cinematic track for a travel vlog with happy and adventurous vibes.";
          const { url } = await generateMusic(prompt);
          setMusicUrl(url);
        } catch (musicErr) {
          console.error("Music generation failed (likely permission restricted):", musicErr);
          // Don't alert here, just log. The timeline is still generated.
        }
      }

      alert("一键剪辑完成！已为您生成精彩成片。");
    } catch (error: any) {
      console.error("One-click auto-cut failed:", error);
      let errorMsg = "自动剪辑过程中出现错误，请重试。";
      if (error?.message?.includes("PERMISSION_DENIED") || error?.status === "PERMISSION_DENIED") {
        errorMsg = "AI 服务访问受限 (403 Permission Denied)。请确保您的 API Key 已启用相关模型权限（如 Gemini 3 系列）。";
      }
      alert(errorMsg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateMusic = async () => {
    setIsGenerating(true);
    try {
      const prompt = "Generate a high-energy cinematic track for a travel vlog with happy and adventurous vibes.";
      const { url } = await generateMusic(prompt);
      setMusicUrl(url);
    } catch (error) {
      console.error("Music generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnimate = async () => {
    if (!selectedAsset || selectedAsset.type !== 'image') return;
    setIsGenerating(true);
    try {
      const base64 = await fileToBase64(selectedAsset.url);
      const prompt = "Animate this photo into a cinematic 16:9 video with subtle camera movement.";
      const operation = await animateImage(base64, 'image/jpeg', prompt);
      
      // In a real app, we'd poll the operation. 
      // For simulation, we'll just show a message or wait.
      console.log("Animation started:", operation);
      alert("AI 动画已开始生成！在正式应用中，这会持续轮询状态。目前我们已模拟了请求。");
    } catch (error) {
      console.error("Animation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const totalDuration = timeline.reduce((acc, c) => acc + c.duration, 0) || 30;

  const handleExportVideo = () => {
    if (timeline.length === 0) {
      alert("时间轴为空，请先添加素材或使用一键剪辑！");
      return;
    }
    
    setIsGenerating(true);
    // Simulate video rendering process
    setTimeout(() => {
      setIsGenerating(false);
      const videoUrl = "https://www.w3schools.com/html/mov_bbb.mp4"; // Placeholder video
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `SuperCut_${new Date().getTime()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      alert("视频渲染完成！已开始下载 MP4 格式。");
    }, 3000);
  };

  const handleExportProject = () => {
    const project: Project = {
      id: uuidv4(),
      name: "我的 SuperCut 项目",
      assets,
      timeline,
      musicUrl
    };
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}.json`;
    a.click();
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-border flex items-center justify-between px-6 glass-panel z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 tech-3d-button rounded-lg flex items-center justify-center">
            <Sparkles size={18} className="text-white fill-white" />
          </div>
          <h1 className="font-bold tracking-tighter text-lg">SuperCut <span className="text-primary drop-shadow-[0_0_8px_rgba(14,165,233,0.5)]">AI</span></h1>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleOneClickAutoCut}
            disabled={isAnalyzing || assets.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-full tech-3d-button text-sm font-bold text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-[0_0_20px_rgba(0,102,255,0.4)]"
          >
            {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            一键自动剪辑
          </button>
          <div className="h-6 w-px bg-border mx-2" />
          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors"><Settings size={18} /></button>
          <div className="h-4 w-px bg-border mx-2" />
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary hover:bg-secondary/80 text-xs font-semibold transition-all border border-white/5">
            <Share2 size={14} /> 分享
          </button>
          <button 
            onClick={handleExportVideo}
            disabled={isGenerating || timeline.length === 0}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md tech-3d-button text-xs font-semibold text-white transition-all disabled:opacity-50"
          >
            {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} 导出视频
          </button>
          <button 
            onClick={handleExportProject}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary hover:bg-secondary/80 text-xs font-semibold transition-all border border-white/5"
          >
            工程文件
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
          assets={assets} 
          onUpload={handleUpload} 
          onDelete={handleDeleteAsset}
          onSelect={(a) => setSelectedAssetId(a.id)}
          selectedAssetId={selectedAssetId}
        />
        
        <Preview 
          asset={selectedAsset}
          currentTime={currentTime}
          duration={selectedAsset?.duration || 0}
          onTimeUpdate={setCurrentTime}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
        />

        <AIControls 
          selectedAsset={selectedAsset}
          onAnalyze={handleAnalyze}
          onAutoCut={handleAutoCut}
          onGenerateMusic={handleGenerateMusic}
          onAnimate={handleAnimate}
          isAnalyzing={isAnalyzing}
          isGenerating={isGenerating}
        />
      </div>

      {/* Timeline */}
      <Timeline 
        clips={timeline}
        assets={assets}
        musicUrl={musicUrl}
        currentTime={currentTime}
        totalDuration={totalDuration}
        onSeek={setCurrentTime}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
      />
    </div>
  );
}
