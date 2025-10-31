import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface HeroImagePositionEditorProps {
  imageUrl: string;
  initialPosition?: string;
  initialSize?: string;
  onPositionChange: (position: string, scale: number) => void;
}

export default function HeroImagePositionEditor({
  imageUrl,
  initialPosition = "center 65%",
  initialSize = "100%",
  onPositionChange,
}: HeroImagePositionEditorProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 50, y: 65 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0, posX: 50, posY: 65 });
  const hasInitialized = useRef(false);

  // Parse initial size to get scale value
  const parseInitialSize = (size: string): number => {
    if (size.includes("%")) {
      return parseFloat(size);
    }
    return 100;
  };

  const [scale, setScale] = useState(() => parseInitialSize(initialSize));

  // Parse initial position
  useEffect(() => {
    const parts = initialPosition.split(" ");
    let x = 50;
    let y = 65;

    if (parts.length >= 2) {
      const xPart = parts[0];
      const yPart = parts[1];

      // Parse x position
      if (xPart.includes("%")) {
        x = parseFloat(xPart);
      } else if (xPart === "left") {
        x = 0;
      } else if (xPart === "center") {
        x = 50;
      } else if (xPart === "right") {
        x = 100;
      }

      // Parse y position
      if (yPart.includes("%")) {
        y = parseFloat(yPart);
      } else if (yPart === "top") {
        y = 0;
      } else if (yPart === "center") {
        y = 50;
      } else if (yPart === "bottom") {
        y = 100;
      }
    }

    setPosition({ x, y });
  }, [initialPosition]);

  // Update scale when initialSize changes
  useEffect(() => {
    const newScale = parseInitialSize(initialSize);
    setScale(newScale);
  }, [initialSize]);

  // Notify parent of position changes (but not on mount)
  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      return;
    }
    const positionString = `${Math.round(position.x)}% ${Math.round(position.y)}%`;
    onPositionChange(positionString, scale);
  }, [position, scale, onPositionChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: position.x,
      posY: position.y,
    };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;

    // Convert pixel delta to percentage delta
    const percentDeltaX = (deltaX / rect.width) * 100;
    const percentDeltaY = (deltaY / rect.height) * 100;

    const newX = Math.max(0, Math.min(100, dragStartRef.current.posX + percentDeltaX));
    const newY = Math.max(0, Math.min(100, dragStartRef.current.posY + percentDeltaY));

    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging]);

  const handleReset = () => {
    setPosition({ x: 50, y: 65 });
    setScale(100);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Position & Size</CardTitle>
            <CardDescription>
              Drag the image to position it. Use the slider to adjust size.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            data-testid="button-reset-position"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Image Preview */}
        <div className="space-y-2">
          <Label>Preview (drag to reposition)</Label>
          <div
            ref={containerRef}
            className="relative w-full h-64 rounded-md overflow-hidden border-2 border-border cursor-move select-none"
            onMouseDown={handleMouseDown}
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: `${scale}%`,
              backgroundPosition: `${position.x}% ${position.y}%`,
              backgroundRepeat: "no-repeat",
            }}
            data-testid="hero-position-preview"
          >
            {/* Gradient overlay like in the actual hero */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50 pointer-events-none" />
            
            {/* Center crosshair */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 border-2 border-white/50 rounded-full" />
              <div className="absolute w-px h-4 bg-white/50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-6" />
              <div className="absolute w-px h-4 bg-white/50 top-1/2 left-1/2 -translate-x-1/2 translate-y-2" />
              <div className="absolute w-4 h-px bg-white/50 top-1/2 left-1/2 -translate-y-1/2 -translate-x-6" />
              <div className="absolute w-4 h-px bg-white/50 top-1/2 left-1/2 -translate-y-1/2 translate-x-2" />
            </div>

            {/* Sample text overlay to show how it looks */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <h2 className="font-script text-3xl md:text-5xl text-white mb-2">
                  Southern Grace Photography
                </h2>
                <p className="font-serif text-sm md:text-lg text-white/95 italic">
                  Capturing life's most precious moments
                </p>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Position: {Math.round(position.x)}% {Math.round(position.y)}%
            {isDragging && " (dragging...)"}
          </p>
        </div>

        {/* Scale Control */}
        <div className="space-y-2">
          <Label>Image Size: {scale}%</Label>
          <Slider
            value={[scale]}
            onValueChange={(value) => setScale(value[0])}
            min={50}
            max={200}
            step={5}
            data-testid="slider-image-scale"
          />
          <p className="text-xs text-muted-foreground">
            Adjust how zoomed in or out the background image appears
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
