import { ReactNode } from 'react';

interface OnboardingStepProps {
  icon: ReactNode;
  title: string;
  description: string;
  isVisible: boolean;
}

export const OnboardingStep = ({ icon, title, description, isVisible }: OnboardingStepProps) => {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center p-8 transition-all duration-500 ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
      }`}
    >
      <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-cyber border border-primary/50 mb-6 animate-pulse">
        {icon}
      </div>
      <h2 className="text-3xl font-bold tracking-tight mb-4 text-center">
        {title}
      </h2>
      <p className="text-muted-foreground text-center text-lg max-w-md">
        {description}
      </p>
    </div>
  );
};
