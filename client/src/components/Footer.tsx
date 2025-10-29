import { Facebook, Instagram, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FooterProps {
  businessEmail?: string | null;
  businessPhone?: string | null;
  businessAddress?: string | null;
}

export default function Footer({ businessEmail, businessPhone, businessAddress }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-card-border">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div>
            <h3 className="font-script text-3xl text-foreground mb-4">
              Southern Grace Photos
            </h3>
            <p className="text-muted-foreground mb-4">
              Capturing the beauty and grace of life's most precious moments throughout the South.
            </p>
            <div className="flex gap-3">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                data-testid="button-facebook"
                onClick={() => console.log('Facebook clicked')}
              >
                <Facebook className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                data-testid="button-instagram"
                onClick={() => console.log('Instagram clicked')}
              >
                <Instagram className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                data-testid="button-email"
                onClick={() => console.log('Email clicked')}
              >
                <Mail className="w-5 h-5" />
              </Button>
            </div>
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
          <p>&copy; {currentYear} Southern Grace Photos. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
