import React from 'react';
import { PORTFOLIO_THEMES } from '../styles/themes';
import { Check } from 'lucide-react';

export default function ThemeSelector({ selectedTheme, onSelectTheme }) {
  const themeEntries = Object.entries(PORTFOLIO_THEMES);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
      {themeEntries.map(([key, theme]) => {
        const isSelected = selectedTheme === key;

        return (
          <div
            key={key}
            onClick={() => onSelectTheme(key)}
            style={{ backgroundColor: theme.bg }}
            className={`aspect-[4/3] rounded-xl p-3 cursor-pointer border-2 transition-all duration-200 relative overflow-hidden flex flex-col justify-between group ${
              isSelected
                ? 'border-primary shadow-lg shadow-orange-500/20 scale-[1.02]'
                : 'border-[#28283A] hover:border-[#6E6E82] hover:scale-[1.01]'
            }`}
          >
            {/* Header Accent Mockup */}
            <div className="space-y-1.5 pointer-events-none">
              <div className="flex items-center justify-between">
                <div
                  className="h-1.5 w-10 rounded-full"
                  style={{ backgroundColor: theme.primary }}
                />
                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                  </div>
                )}
              </div>
              <div
                className="h-1 w-16 rounded-full opacity-30"
                style={{ backgroundColor: theme.textMuted }}
              />
              
              {/* Mini Card Blocks */}
              <div className="flex gap-1 pt-1.5">
                <div
                  className="h-4 flex-1 rounded border"
                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                />
                <div
                  className="h-4 flex-1 rounded border"
                  style={{ backgroundColor: theme.card, borderColor: theme.border }}
                />
              </div>
            </div>

            {/* Bottom Label */}
            <div
              className="py-1 px-2 rounded -mx-1 -mb-1 backdrop-blur-md flex items-center justify-between"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
            >
              <span
                className="text-[11px] font-bold tracking-wider font-display uppercase truncate"
                style={{ color: theme.text }}
              >
                {theme.name}
              </span>
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: theme.primary }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
