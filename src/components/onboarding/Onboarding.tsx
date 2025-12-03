import { useState, useEffect } from 'react';
import { Heart, Zap, Globe, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OnboardingStep } from './OnboardingStep';
import { OnboardingBackground } from './OnboardingBackground';

interface OnboardingProps {
  onComplete: () => void;
}

const steps = [
  {
    icon: <Heart className="w-12 h-12 text-primary" />,
    title: 'Welcome to LoveBites',
    description: 'Send love, not just money. Experience the future of micro-payments with XRP.',
  },
  {
    icon: <Zap className="w-12 h-12 text-primary" />,
    title: 'What are Bites?',
    description: 'Bites are tiny units of value. 100+ Bites equal around $1. Perfect for showing appreciation in small, meaningful ways.',
  },
  {
    icon: <Globe className="w-12 h-12 text-primary" />,
    title: 'Powered by XRP',
    description: 'Your phone number is mapped to an XRP ledger account. Fast, secure, and global transactions at your fingertips.',
  },
  {
    icon: <Send className="w-12 h-12 text-primary" />,
    title: 'Ready to Send Love?',
    description: 'Enter a phone number, choose your Bites, and spread the love. It\'s that simple.',
  },
];

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Reset progress when step changes
    setProgress(0);
    
    // Update progress every 40ms for smooth animation (100 updates over 3.5 seconds)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + 1.143; // Increment by ~1.143% every 40ms (87.5 steps in 3500ms)
      });
    }, 40);

    // Auto-advance after 3.5 seconds
    const timer = setTimeout(() => {
      if (currentStep < steps.length - 1) {
        handleNext();
      } else {
        // On last step, complete onboarding
        onComplete();
      }
    }, 3500);
    
    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentStep(currentStep + 1);
        setIsTransitioning(false);
      }, 200);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl">
      <OnboardingBackground />
      <div className="min-h-screen flex flex-col items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-2xl relative h-[400px]">
          {steps.map((step, index) => (
            <OnboardingStep
              key={index}
              icon={step.icon}
              title={step.title}
              description={step.description}
              isVisible={currentStep === index && !isTransitioning}
            />
          ))}
        </div>

        <div className="flex gap-4 mt-12">
          {currentStep < steps.length - 1 && (
            <Button
              variant="outline"
              size="lg"
              onClick={handleSkip}
              className="min-w-[120px]"
            >
              Skip
            </Button>
          )}
          <Button
            variant="cyber"
            size="lg"
            onClick={handleNext}
            className={currentStep < steps.length - 1 ? "min-w-[120px]" : "min-w-[200px]"}
          >
            {currentStep < steps.length - 1 ? 'Next' : 'Get Started'}
          </Button>
        </div>

        <div className="flex gap-3 mt-8 w-full max-w-md">
          {steps.map((_, index) => (
            <div
              key={index}
              className="relative h-2 flex-1 bg-border/50 rounded-full overflow-hidden"
            >
              <div
                className={`absolute inset-y-0 left-0 bg-primary shadow-neon transition-all duration-100 rounded-full ${
                  index === currentStep ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  width: index === currentStep ? `${progress}%` : '0%',
                }}
              />
              {index < currentStep && (
                <div className="absolute inset-0 bg-primary/80 rounded-full" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
