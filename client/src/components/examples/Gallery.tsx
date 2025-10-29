import Gallery from '../Gallery';
import image1 from '@assets/image_1761697107343.png';

export default function GalleryExample() {
  const images = [
    { src: image1, alt: 'Senior portrait', category: 'Seniors' },
    { src: image1, alt: 'Wedding photo', category: 'Weddings' },
    { src: image1, alt: 'Family portrait', category: 'Family' },
    { src: image1, alt: 'Senior photo', category: 'Seniors' },
    { src: image1, alt: 'Engagement photo', category: 'Weddings' },
    { src: image1, alt: 'Newborn photo', category: 'Newborns' },
  ];

  return <Gallery images={images} />;
}
