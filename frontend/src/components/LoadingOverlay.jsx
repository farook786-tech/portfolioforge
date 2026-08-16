import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const DEFAULT_STAGES = [
  'Analyzing profile and resume content...',
  'Extracting professional milestones & impact...',
  'Identifying verified skills and technologies...',
  'Structuring clean, responsive design modules...',
  'Finalizing your production portfolio...'
];

export default function LoadingOverlay({
  isOpen,
  title = 'Generating Your Portfolio',
  stages = DEFAULT_STAGES,
  progress = 0
}) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setStageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % stages.length);
    }, 2400);

    return () => clearInterval(interval);
  }, [isOpen, stages]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-[#060608]/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="max-w-md w-full flex flex-col items-center text-center space-y-6">
        {/* Animated Rings */}
        <div className="relative flex items-center justify-center">
          <div className="spinner-ring" />
          <div className="absolute">
            <Sparkles className="w-6 h-6 text-primary animate-pulse" />
          </div>
        </div>

        {/* Title & Stage message */}
        <div className="space-y-2">
          <h3 className="font-display font-bold text-xl text-white tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-[#6E6E82] h-6 transition-all duration-300 font-medium">
            {stages[stageIndex]}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-56 h-1.5 bg-[#1E1E26] rounded-full overflow-hidden border border-[#28283A]">
          <div
            className="h-full bg-gradient-to-r from-primary via-orange-400 to-secondary transition-all duration-500 rounded-full"
            style={{ width: `${Math.max(10, Math.min(100, progress || ((stageIndex + 1) / stages.length) * 90))}%` }}
          />
        </div>

        <div className="text-[10px] text-[#4A4A5A] uppercase tracking-widest font-semibold">
          AI Architecture Engine &bull; Zero Hallucination Mode
        </div>
      </div>
    </div>
  );
}
