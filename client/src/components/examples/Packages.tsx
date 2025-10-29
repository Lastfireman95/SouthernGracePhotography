import Packages from '../Packages';

export default function PackagesExample() {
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

  return <Packages packages={packages} onBookClick={() => console.log('Book clicked')} />;
}
