import React from 'react';
import { Check } from 'lucide-react';

export default function StepIndicator({ steps, currentStep, onStepClick }) {
  return (
    <div className="flex items-center justify-center mb-8 px-2 overflow-x-auto py-2">
      {steps.map((step, idx) => {
        const stepNum = idx + 1;
        const isCompleted = stepNum < currentStep;
        const isActive = stepNum === currentStep;

        return (
          <React.Fragment key={idx}>
            {idx > 0 && (
              <div
                className={`h-0.5 w-8 sm:w-12 transition-colors duration-300 mx-1 flex-shrink-0 ${
                  isCompleted ? 'bg-emerald-400' : 'bg-[#28283A]'
                }`}
              />
            )}
            <button
              type="button"
              disabled={!onStepClick || (!isCompleted && !isActive)}
              onClick={() => onStepClick && isCompleted && onStepClick(stepNum)}
              className={`flex items-center gap-2 group flex-shrink-0 focus:outline-none ${
                isCompleted && onStepClick ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold font-display transition-all duration-300 ${
                  isCompleted
                    ? 'bg-emerald-400 text-black border-2 border-emerald-400'
                    : isActive
                    ? 'border-2 border-primary text-primary shadow-lg shadow-orange-500/25 bg-[#16161C]'
                    : 'border-2 border-[#28283A] text-[#6E6E82] bg-[#0E0E12]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : stepNum}
              </div>
              <span
                className={`hidden md:inline text-xs font-medium font-display transition-colors ${
                  isActive ? 'text-white font-semibold' : isCompleted ? 'text-[#F0F0F4]' : 'text-[#6E6E82]'
                }`}
              >
                {step.title}
              </span>
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}
