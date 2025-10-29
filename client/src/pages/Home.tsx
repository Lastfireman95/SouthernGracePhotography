import { useRef, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Settings } from "@shared/schema";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import Packages from "@/components/Packages";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import AdminPanel from "@/components/AdminPanel";
import heroImage from '@assets/image_1761697107343.png';
import image1 from '@assets/image_1761697456819.png';
import image2 from '@assets/image_1761697465159.png';
import image3 from '@assets/image_1761697472329.png';
import image4 from '@assets/image_1761697486262.png';

export default function Home() {
  const contactRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const packagesRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const adminRef = useRef<HTMLDivElement>(null);

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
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
    const refs = {
      home: homeRef,
      gallery: galleryRef,
      packages: packagesRef,
      contact: contactRef,
      admin: adminRef,
    };

    const targetRef = refs[section as keyof typeof refs];
    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleContactClick = () => {
    contactRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const galleryImages = [
    { src: heroImage, alt: 'Senior portrait with vintage truck', category: 'Seniors' },
    { src: image1, alt: 'Sisters autumn portrait', category: 'Family' },
    { src: image2, alt: 'Christmas mini session with sisters', category: 'Holiday' },
    { src: image3, alt: 'Christmas outdoor family session', category: 'Holiday' },
    { src: image4, alt: 'Christmas props setup', category: 'Holiday' },
    { src: heroImage, alt: 'Senior graduation photo', category: 'Seniors' },
    { src: image1, alt: 'Best friends portrait', category: 'Seniors' },
    { src: image2, alt: 'Holiday mini session', category: 'Holiday' },
    { src: image3, alt: 'Mother daughter Christmas photo', category: 'Family' },
  ];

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

  if (isLoading) {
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
        <Hero image={heroImage} onContactClick={handleContactClick} />
      </div>
      
      <div ref={galleryRef}>
        <Gallery images={galleryImages} />
      </div>
      
      <div ref={packagesRef}>
        <Packages packages={packages} onBookClick={handleContactClick} />
      </div>
      
      <div ref={contactRef}>
        <ContactForm schedulingEnabled={schedulingEnabled} />
      </div>

      <div ref={adminRef}>
        <AdminPanel
          packages={packages}
          onPackagesUpdate={setPackages}
          schedulingEnabled={schedulingEnabled}
          onSchedulingToggle={setSchedulingEnabled}
        />
      </div>
      
      <Footer />
    </div>
  );
}
