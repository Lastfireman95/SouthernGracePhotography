import { Facebook, Instagram, Mail } from "lucide-react";
import { SiPinterest, SiX } from "react-icons/si";
import { Button } from "@/components/ui/button";

interface FooterProps {
  businessEmail?: string | null;
  businessPhone?: string | null;
  businessAddress?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  twitterUrl?: string | null;
  pinterestUrl?: string | null;
}

export default function Footer({ 
  businessEmail, 
  businessPhone, 
  businessAddress,
  facebookUrl,
  instagramUrl,
  twitterUrl,
  pinterestUrl
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-card-border">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div>
            <h3 className="font-script text-3xl text-foreground mb-4">
              Southern Grace Photography
            </h3>
            <p className="text-muted-foreground mb-4">
              Capturing the beauty and grace of life's most precious moments throughout the South.
            </p>
            {(facebookUrl || instagramUrl || twitterUrl || pinterestUrl) && (
              <div className="flex gap-3">
                {facebookUrl && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full"
                    data-testid="button-facebook"
                    asChild
                  >
                    <a href={facebookUrl} target="_blank" rel="noopener noreferrer">
                      <Facebook className="w-5 h-5" />
                    </a>
                  </Button>
                )}
                {instagramUrl && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full"
                    data-testid="button-instagram"
                    asChild
                  >
                    <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
                      <Instagram className="w-5 h-5" />
                    </a>
                  </Button>
                )}
                {twitterUrl && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full"
                    data-testid="button-twitter"
                    asChild
                  >
                    <a href={twitterUrl} target="_blank" rel="noopener noreferrer">
                      <SiX className="w-4 h-4" />
                    </a>
                  </Button>
                )}
                {pinterestUrl && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full"
                    data-testid="button-pinterest"
                    asChild
                  >
                    <a href={pinterestUrl} target="_blank" rel="noopener noreferrer">
                      <SiPinterest className="w-4 h-4" />
                    </a>
                  </Button>
                )}
              </div>
            )}
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => console.log('Home clicked')}
                  className="text-muted-foreground hover:text-foreground transition-colors hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                  data-testid="link-footer-home"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => console.log('Gallery clicked')}
                  className="text-muted-foreground hover:text-foreground transition-colors hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                  data-testid="link-footer-gallery"
                >
                  Gallery
                </button>
              </li>
              <li>
                <button
                  onClick={() => console.log('Packages clicked')}
                  className="text-muted-foreground hover:text-foreground transition-colors hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                  data-testid="link-footer-packages"
                >
                  Packages
                </button>
              </li>
              <li>
                <button
                  onClick={() => console.log('Contact clicked')}
                  className="text-muted-foreground hover:text-foreground transition-colors hover-elevate active-elevate-2 px-2 py-1 rounded-md"
                  data-testid="link-footer-contact"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Contact Info</h4>
            <ul className="space-y-2 text-muted-foreground">
              {businessEmail && <li data-testid="text-business-email">{businessEmail}</li>}
              {businessPhone && <li data-testid="text-business-phone">{businessPhone}</li>}
              {businessAddress && <li data-testid="text-business-address">{businessAddress}</li>}
              {!businessEmail && !businessPhone && !businessAddress && (
                <>
                  <li>info@southerngracephotos.com</li>
                  <li>(555) 123-4567</li>
                  <li>Serving the Greater Southern Region</li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Southern Grace Photography. All rights reserved.</p>
          <p className="mt-2" data-testid="text-signature">Page built by Kendal Purcell</p>
        </div>
      </div>
    </footer>
  );
}
