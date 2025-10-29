import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface Package {
  name: string;
  price: string;
  features: string[];
  featured?: boolean;
}

interface PackagesProps {
  packages: Package[];
  onBookClick: () => void;
}

export default function Packages({ packages, onBookClick }: PackagesProps) {
  return (
    <section className="py-16 md:py-24 px-6 bg-muted/30" id="packages">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-semibold text-foreground mb-4">
            Photography Packages
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose the perfect package for your special moments
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {packages.map((pkg, index) => (
            <Card
              key={index}
              className={`flex flex-col ${pkg.featured ? 'md:scale-105 shadow-lg' : ''}`}
              data-testid={`card-package-${index}`}
            >
              <CardHeader className="text-center pb-6">
                <h3 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-2">
                  {pkg.name}
                </h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl md:text-5xl font-bold text-foreground">
                    ${pkg.price}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="flex-1 pb-6">
                <div className="h-px bg-border mb-6" />
                <ul className="space-y-3">
                  {pkg.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full rounded-full"
                  variant={pkg.featured ? "default" : "outline"}
                  onClick={onBookClick}
                  data-testid={`button-book-${index}`}
                >
                  Book This Package
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
