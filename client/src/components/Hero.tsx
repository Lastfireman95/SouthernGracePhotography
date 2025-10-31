import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

interface HeroProps {
  image: string;
  backgroundPosition?: string;
  backgroundSize?: string;
  heroText?: string | null;
  onContactClick: () => void;
}

export default function Hero({ image, backgroundPosition = 'center 65%', backgroundSize = '100%', heroText, onContactClick }: HeroProps) {
  return (
    <section className="relative min-h-screen w-full flex items-center justify-center pt-20 md:pt-24">
      <div 
        className="absolute inset-0"
        style={{ 
          backgroundImage: `url(${image})`,
          backgroundPosition,
          backgroundSize,
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50" />
      </div>
      
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <h1 className="font-script text-5xl md:text-7xl lg:text-8xl text-white mb-4">
          Southern Grace Photography
        </h1>
        <p className="font-serif text-xl md:text-3xl text-white/95 mb-8 italic">
          {heroText || "Capturing life's most precious moments"}
        </p>
        <Button
          size="lg"
          onClick={onContactClick}
          data-testid="button-contact-hero"
          className="rounded-full px-8 py-6 text-lg bg-white/20 backdrop-blur-md border-2 border-white/40 text-white hover:bg-white/30"
        >
          Book Your Session
        </Button>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <ChevronDown className="w-8 h-8 text-white/80" />
      </div>
    </section>
  );
}
