import React from 'react';
import { useToast } from '../context/ToastContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed top-20 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let icon = <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />;
        let borderClass = 'border-cyan-500/30 bg-[#0C4A6E]/90 text-[#BAE6FD]';

        if (toast.type === 'ok') {
          icon = <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />;
          borderClass = 'border-emerald-500/30 bg-[#064E3B]/90 text-[#A7F3D0]';
        } else if (toast.type === 'er') {
          icon = <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />;
          borderClass = 'border-rose-500/30 bg-[#7F1D1D]/90 text-[#FECACA]';
        } else if (toast.type === 'warn') {
          icon = <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />;
          borderClass = 'border-amber-500/30 bg-[#78350F]/90 text-[#FDE68A]';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto backdrop-blur-md border rounded-xl p-3.5 shadow-2xl flex items-start gap-3 transition-all duration-300 animate-in slide-in-from-right-8 fade-in ${borderClass}`}
          >
            <div className="mt-0.5">{icon}</div>
            <div className="text-xs font-medium leading-snug flex-1 break-words">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-white/60 hover:text-white transition-colors ml-1 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
