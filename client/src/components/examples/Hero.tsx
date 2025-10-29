import Hero from '../Hero';
import heroImage from '@assets/generated_images/Romantic_sunset_couple_portrait_b841ed62.png';

export default function HeroExample() {
  return <Hero image={heroImage} onContactClick={() => console.log('Contact clicked')} />;
}
