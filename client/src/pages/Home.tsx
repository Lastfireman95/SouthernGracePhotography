import { useRef, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Settings, GalleryImage, HeroImage } from "@shared/schema";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import Welcome from "@/components/Welcome";
import Packages from "@/components/Packages";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import heroImageFallback from '@assets/image_1761697107343.png';

export default function Home() {
  const contactRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const packagesRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  const { data: settings, isLoading: settingsLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const { data: galleryImages = [], isLoading: galleryLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery-images"],
  });

  const { data: heroImageData, isLoading: heroLoading } = useQuery<HeroImage>({
    queryKey: ["/api/hero-images/active"],
  });

  const [schedulingEnabled, setSchedulingEnabled] = useState(true);

  useEffect(() => {
    if (settings) {
      setSchedulingEnabled(settings.schedulingEnabled);
      if (Array.isArray(settings.packages)) {
        setPackages(settings.packages);
      }
    }
  }, [settings]);

  const handleNavigate = (section: string) => {
    if (section === 'admin') {
      window.location.href = '/admin';
      return;
    }

    const refs = {
      home: homeRef,
      gallery: galleryRef,
      packages: packagesRef,
      contact: contactRef,
    };

    const targetRef = refs[section as keyof typeof refs];
    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleContactClick = () => {
    contactRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initialPackages = [
    {
      name: 'Essential',
      price: '299',
      features: [
        '1 hour session',
        '20 edited digital photos',
        'Online gallery',
        'Print release',
      ],
    },
    {
      name: 'Signature',
      price: '499',
      featured: true,
      features: [
        '2 hour session',
        '50 edited digital photos',
        'Online gallery',
        'Print release',
        'Custom USB drive',
      ],
    },
    {
      name: 'Premium',
      price: '799',
      features: [
        '3 hour session',
        '100 edited digital photos',
        'Online gallery',
        'Print release',
        'Custom album & USB',
        'Multiple locations',
      ],
    },
  ];

  const [packages, setPackages] = useState(initialPackages);

  const heroImage = heroImageData?.url || heroImageFallback;
  const heroBackgroundPosition = heroImageData?.backgroundPosition || 'center 65%';
  const heroBackgroundSize = heroImageData?.backgroundSize || '100%';

  if (settingsLoading || galleryLoading || heroLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation onNavigate={handleNavigate} />
      
      <div ref={homeRef}>
        <Hero 
          image={heroImage} 
          backgroundPosition={heroBackgroundPosition}
          backgroundSize={heroBackgroundSize}
          heroText={settings?.heroText}
          onContactClick={handleContactClick} 
        />
      </div>
      
      <div ref={galleryRef}>
        <Gallery images={galleryImages.map(img => ({ src: img.url, alt: img.alt, category: img.category }))} />
      </div>
      
      <Welcome welcomeText={settings?.welcomeText} />
      
      <div ref={packagesRef}>
        <Packages packages={packages} onBookClick={handleContactClick} />
      </div>
      
      <div ref={contactRef}>
        <ContactForm 
          schedulingEnabled={schedulingEnabled}
          contactText={settings?.contactText}
          packages={packages}
          businessEmail={settings?.businessEmail ?? undefined}
          businessPhone={settings?.businessPhone ?? undefined}
          businessAddress={settings?.businessAddress ?? undefined}
          businessHours={settings?.businessHours ?? undefined}
        />
      </div>
      
      <Footer
        businessEmail={settings?.businessEmail}
        businessPhone={settings?.businessPhone}
        businessAddress={settings?.businessAddress}
        facebookUrl={settings?.facebookUrl}
        instagramUrl={settings?.instagramUrl}
        twitterUrl={settings?.twitterUrl}
        pinterestUrl={settings?.pinterestUrl}
      />
    </div>
  );
}
