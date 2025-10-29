import { useState } from 'react';
import AdminPanel from '../AdminPanel';

export default function AdminPanelExample() {
  const [schedulingEnabled, setSchedulingEnabled] = useState(true);
  
  const packages = [
    {
      name: 'Essential',
      price: '299',
      features: ['1 hour session', '20 edited digital photos'],
    },
    {
      name: 'Signature',
      price: '499',
      featured: true,
      features: ['2 hour session', '50 edited digital photos'],
    },
  ];

  return (
    <AdminPanel
      packages={packages}
      onPackagesUpdate={(pkgs) => console.log('Packages updated:', pkgs)}
      schedulingEnabled={schedulingEnabled}
      onSchedulingToggle={setSchedulingEnabled}
    />
  );
}
