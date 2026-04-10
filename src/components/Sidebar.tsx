import React from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Video, Image as ImageIcon, Trash2, Sparkles } from 'lucide-react';
import { Asset } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  assets: Asset[];
  onUpload: (files: File[]) => void;
  onDelete: (id: string) => void;
  onSelect: (asset: Asset) => void;
  selectedAssetId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ assets, onUpload, onDelete, onSelect, selectedAssetId }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onUpload,
    accept: {
      'video/*': ['.mp4', '.mov'],
      'image/*': ['.jpg', '.png', '.jpeg']
    }
  } as any);

  return (
    <div className="w-72 border-r border-border flex flex-col glass-panel h-full shadow-2xl">
      <div className="p-4 border-b border-border flex items-center justify-between bg-blue-900/30">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">素材库</h2>
        <div {...getRootProps()} className="cursor-pointer hover:text-primary transition-colors">
          <input {...getInputProps()} />
          <Upload size={18} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
        {assets.length === 0 && (
          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed border-border rounded-lg p-8 text-center transition-colors cursor-pointer",
              isDragActive && "border-primary bg-primary/5"
            )}
          >
            <input {...getInputProps()} />
            <p className="text-xs text-muted-foreground">拖拽媒体文件到此处</p>
          </div>
        )}

        {assets.map((asset) => (
          <div
            key={asset.id}
            onClick={() => onSelect(asset)}
            className={cn(
              "group relative rounded-md overflow-hidden border border-border cursor-pointer transition-all hover:border-primary/50 tech-card-3d",
              selectedAssetId === asset.id && "border-primary ring-2 ring-primary shadow-[0_0_25px_rgba(0,102,255,0.5)]"
            )}
          >
            <div className="aspect-video bg-blue-900/40 flex items-center justify-center relative">
              {asset.type === 'video' ? (
                <video src={asset.url} className="w-full h-full object-cover opacity-70" />
              ) : (
                <img src={asset.url} className="w-full h-full object-cover opacity-70" referrerPolicy="no-referrer" />
              )}
              <div className="absolute inset-0 flex items-center justify-center text-primary drop-shadow-lg">
                {asset.type === 'video' ? <Video size={20} /> : <ImageIcon size={20} />}
              </div>
              {asset.analysis && (
                <div className="absolute top-1 right-1">
                  <Sparkles size={12} className="text-primary fill-primary" />
                </div>
              )}
            </div>
            <div className="p-2 flex items-center justify-between bg-secondary/30">
              <span className="text-[10px] truncate max-w-[120px] font-mono">{asset.name}</span>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(asset.id); }}
                className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 transition-opacity"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
