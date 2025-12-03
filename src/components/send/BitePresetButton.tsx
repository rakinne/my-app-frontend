import { BITE_PRESETS, BitePresetType } from '@/lib/constants';
import { Heart } from 'lucide-react';

interface BitePresetButtonProps {
  onSelect: (type: BitePresetType, bites: number) => void;
  selectedType?: BitePresetType | null;
}

export const BitePresetButton = ({ onSelect, selectedType }: BitePresetButtonProps) => {
  const handleClick = (key: BitePresetType) => {
    const preset = BITE_PRESETS[key];
    if (!preset || !onSelect) return;
    onSelect(key, preset.bites);
  };

  return (
    <div 
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-br from-accent/10 to-primary/10 border border-accent/30 shadow-lg backdrop-blur-sm"
      role="group" 
      aria-label="Bite amount presets"
    >
      <div className="flex items-center justify-center px-2 py-1 rounded-full bg-card/80">
        <Heart className="w-5 h-5 text-accent fill-accent" aria-hidden="true" />
      </div>

      <div className="w-px self-stretch bg-gradient-to-b from-transparent via-accent/50 to-transparent" />

      <button
        type="button"
        className={`px-3 py-1.5 rounded-full flex flex-col items-start transition-all duration-200 hover:bg-card/60 hover:scale-105 ${
          selectedType === 'small' ? 'bg-card/90 shadow-neon' : ''
        }`}
        onClick={() => handleClick('small')}
      >
        <span className="text-xs font-semibold text-accent">{BITE_PRESETS.small.label}</span>
        <span className="text-[10px] text-muted-foreground">1 Bite • 1¢</span>
      </button>

      <button
        type="button"
        className={`px-3 py-1.5 rounded-full flex flex-col items-start transition-all duration-200 hover:bg-card/60 hover:scale-105 ${
          selectedType === 'big' ? 'bg-card/90 shadow-neon' : ''
        }`}
        onClick={() => handleClick('big')}
      >
        <span className="text-xs font-semibold text-accent">{BITE_PRESETS.big.label}</span>
        <span className="text-[10px] text-muted-foreground">25 Bites • 25¢</span>
      </button>

      <button
        type="button"
        className={`px-3 py-1.5 rounded-full flex flex-col items-start transition-all duration-200 bg-card/40 hover:bg-card/80 hover:scale-105 shadow-sm ${
          selectedType === 'love' ? 'bg-card/90 shadow-neon-strong' : ''
        }`}
        onClick={() => handleClick('love')}
      >
        <span className="text-xs font-semibold text-primary">{BITE_PRESETS.love.label}</span>
        <span className="text-[10px] text-muted-foreground">$1 Love</span>
      </button>
    </div>
  );
};
