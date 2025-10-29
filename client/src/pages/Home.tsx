import { useRef } from "react";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import Gallery from "@/components/Gallery";
import Packages from "@/components/Packages";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import heroImage from '@assets/image_1761697107343.png';

export default function Home() {
  const contactRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const packagesRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  const handleNavigate = (section: string) => {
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

  const galleryImages = [
    { src: heroImage, alt: 'Senior portrait with vintage truck', category: 'Seniors' },
    { src: heroImage, alt: 'Wedding couple portrait', category: 'Weddings' },
    { src: heroImage, alt: 'Family outdoor session', category: 'Family' },
    { src: heroImage, alt: 'Senior graduation photo', category: 'Seniors' },
    { src: heroImage, alt: 'Engagement session', category: 'Weddings' },
    { src: heroImage, alt: 'Newborn photography', category: 'Newborns' },
    { src: heroImage, alt: 'Maternity photography', category: 'Family' },
    { src: heroImage, alt: 'Bridal portrait', category: 'Weddings' },
    { src: heroImage, alt: 'Senior outdoor portrait', category: 'Seniors' },
  ];

  const packages = [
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
        <ContactForm />
      </div>
      
      <Footer />
    </div>
  );
}
