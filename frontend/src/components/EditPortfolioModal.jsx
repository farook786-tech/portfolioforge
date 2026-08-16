import React from 'react';
import { X, Check, Sparkles } from 'lucide-react';
import PortfolioEditor from './PortfolioEditor';

export default function EditPortfolioModal({ isOpen, onClose, portfolioData, onSave }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-[#0E0E12] border border-[#28283A] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#28283A] flex items-center justify-between bg-[#16161C]/50 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-white">Edit Portfolio</h3>
              <p className="text-[11px] text-[#6E6E82]">Add, edit, delete and reorder every section. Changes update the live preview instantly.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E6E82] hover:text-white hover:bg-[#28283A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <PortfolioEditor
            data={portfolioData}
            onChange={(updatedData) => onSave(updatedData)}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#28283A] flex justify-end gap-2.5 bg-[#16161C]/50 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary text-xs flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Done
          </button>
        </div>
      </div>
    </div>
  );
}
