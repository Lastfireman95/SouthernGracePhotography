import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Package {
  name: string;
  price: string;
  features: string[];
  featured?: boolean;
}

interface AdminPanelProps {
  packages: Package[];
  onPackagesUpdate: (packages: Package[]) => void;
  schedulingEnabled: boolean;
  onSchedulingToggle: (enabled: boolean) => void;
  heroText?: string | null;
  welcomeText?: string | null;
  contactText?: string | null;
  businessEmail?: string | null;
  businessPhone?: string | null;
  businessAddress?: string | null;
  businessHours?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  twitterUrl?: string | null;
  pinterestUrl?: string | null;
  onContactInfoUpdate: (info: { 
    heroText?: string | null;
    welcomeText?: string | null;
    contactText?: string | null;
    businessEmail?: string | null; 
    businessPhone?: string | null; 
    businessAddress?: string | null; 
    businessHours?: string | null;
    facebookUrl?: string | null;
    instagramUrl?: string | null;
    twitterUrl?: string | null;
    pinterestUrl?: string | null;
  }) => void;
}

export default function AdminPanel({ 
  packages, 
  onPackagesUpdate,
  schedulingEnabled,
  onSchedulingToggle,
  heroText,
  welcomeText,
  contactText,
  businessEmail,
  businessPhone,
  businessAddress,
  businessHours,
  facebookUrl,
  instagramUrl,
  twitterUrl,
  pinterestUrl,
  onContactInfoUpdate
}: AdminPanelProps) {
  const [editedPackages, setEditedPackages] = useState<Package[]>(packages);
  const [editedSchedulingEnabled, setEditedSchedulingEnabled] = useState(schedulingEnabled);
  const [editedHeroText, setEditedHeroText] = useState(heroText || '');
  const [editedWelcomeText, setEditedWelcomeText] = useState(welcomeText || '');
  const [editedContactText, setEditedContactText] = useState(contactText || '');
  const [editedBusinessEmail, setEditedBusinessEmail] = useState(businessEmail || '');
  const [editedBusinessPhone, setEditedBusinessPhone] = useState(businessPhone || '');
  const [editedBusinessAddress, setEditedBusinessAddress] = useState(businessAddress || '');
  const [editedBusinessHours, setEditedBusinessHours] = useState(businessHours || '');
  const [editedFacebookUrl, setEditedFacebookUrl] = useState(facebookUrl || '');
  const [editedInstagramUrl, setEditedInstagramUrl] = useState(instagramUrl || '');
  const [editedTwitterUrl, setEditedTwitterUrl] = useState(twitterUrl || '');
  const [editedPinterestUrl, setEditedPinterestUrl] = useState(pinterestUrl || '');
  const { toast } = useToast();

  useEffect(() => {
    setEditedPackages(packages);
  }, [packages]);

  useEffect(() => {
    setEditedSchedulingEnabled(schedulingEnabled);
  }, [schedulingEnabled]);

  useEffect(() => {
    setEditedHeroText(heroText || '');
    setEditedWelcomeText(welcomeText || '');
    setEditedContactText(contactText || '');
    setEditedBusinessEmail(businessEmail || '');
    setEditedBusinessPhone(businessPhone || '');
    setEditedBusinessAddress(businessAddress || '');
    setEditedBusinessHours(businessHours || '');
    setEditedFacebookUrl(facebookUrl || '');
    setEditedInstagramUrl(instagramUrl || '');
    setEditedTwitterUrl(twitterUrl || '');
    setEditedPinterestUrl(pinterestUrl || '');
  }, [heroText, welcomeText, contactText, businessEmail, businessPhone, businessAddress, businessHours, facebookUrl, instagramUrl, twitterUrl, pinterestUrl]);

  const handlePackageChange = (index: number, field: keyof Package, value: any) => {
    const updated = [...editedPackages];
    updated[index] = { ...updated[index], [field]: value };
    setEditedPackages(updated);
  };

  const handleFeatureChange = (pkgIndex: number, featureIndex: number, value: string) => {
    const updated = [...editedPackages];
    updated[pkgIndex].features[featureIndex] = value;
    setEditedPackages(updated);
  };

  const addFeature = (pkgIndex: number) => {
    const updated = [...editedPackages];
    updated[pkgIndex].features.push("");
    setEditedPackages(updated);
  };

  const removeFeature = (pkgIndex: number, featureIndex: number) => {
    const updated = [...editedPackages];
    updated[pkgIndex].features.splice(featureIndex, 1);
    setEditedPackages(updated);
  };

  const addPackage = () => {
    setEditedPackages([...editedPackages, {
      name: "New Package",
      price: "0",
      features: ["Feature 1"],
      featured: false,
    }]);
  };

  const removePackage = (index: number) => {
    const updated = editedPackages.filter((_, i) => i !== index);
    setEditedPackages(updated);
  };

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: { 
      schedulingEnabled: boolean; 
      packages: any;
      heroText?: string | null;
      welcomeText?: string | null;
      contactText?: string | null;
      businessEmail?: string | null;
      businessPhone?: string | null;
      businessAddress?: string | null;
      businessHours?: string | null;
      facebookUrl?: string | null;
      instagramUrl?: string | null;
      twitterUrl?: string | null;
      pinterestUrl?: string | null;
    }) => {
      const res = await apiRequest("PUT", "/api/settings", data);
      return await res.json();
    },
    onSuccess: (data) => {
      onPackagesUpdate(data.packages);
      onSchedulingToggle(data.schedulingEnabled);
      onContactInfoUpdate({
        heroText: data.heroText,
        welcomeText: data.welcomeText,
        contactText: data.contactText,
        businessEmail: data.businessEmail,
        businessPhone: data.businessPhone,
        businessAddress: data.businessAddress,
        businessHours: data.businessHours,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        twitterUrl: data.twitterUrl,
        pinterestUrl: data.pinterestUrl,
      });
      toast({
        title: "Settings saved!",
        description: "Your pricing, scheduling, and content have been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateSettingsMutation.mutate({
      schedulingEnabled: editedSchedulingEnabled,
      packages: editedPackages,
      heroText: editedHeroText.trim() || null,
      welcomeText: editedWelcomeText.trim() || null,
      contactText: editedContactText.trim() || null,
      businessEmail: editedBusinessEmail.trim() || null,
      businessPhone: editedBusinessPhone.trim() || null,
      businessAddress: editedBusinessAddress.trim() || null,
      businessHours: editedBusinessHours.trim() || null,
      facebookUrl: editedFacebookUrl.trim() || null,
      instagramUrl: editedInstagramUrl.trim() || null,
      twitterUrl: editedTwitterUrl.trim() || null,
      pinterestUrl: editedPinterestUrl.trim() || null,
    });
  };

  return (
    <div className="py-16 md:py-24 px-6 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-serif text-4xl md:text-5xl font-semibold text-foreground mb-4">
            Admin Settings
          </h2>
          <p className="text-lg text-muted-foreground">
            Manage your pricing packages and booking availability
          </p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="business-email">Business Email</Label>
                  <Input
                    id="business-email"
                    type="email"
                    placeholder="contact@southerngrace.com"
                    value={editedBusinessEmail}
                    onChange={(e) => setEditedBusinessEmail(e.target.value)}
                    data-testid="input-business-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business-phone">Business Phone</Label>
                  <Input
                    id="business-phone"
                    type="tel"
                    placeholder="(555) 123-4567"
                    value={editedBusinessPhone}
                    onChange={(e) => setEditedBusinessPhone(e.target.value)}
                    data-testid="input-business-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business-address">Business Address</Label>
                  <Input
                    id="business-address"
                    placeholder="123 Main Street, City, State 12345"
                    value={editedBusinessAddress}
                    onChange={(e) => setEditedBusinessAddress(e.target.value)}
                    data-testid="input-business-address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business-hours">Business Hours</Label>
                  <Textarea
                    id="business-hours"
                    placeholder="Mon-Fri: 9am - 6pm&#10;Sat: By appointment&#10;Sun: Closed"
                    value={editedBusinessHours}
                    onChange={(e) => setEditedBusinessHours(e.target.value)}
                    className="min-h-24 resize-none"
                    data-testid="input-business-hours"
                  />
                  <p className="text-sm text-muted-foreground">
                    Enter your business hours (one line per day or time period)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Page Content</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="hero-text">Hero Section Text</Label>
                  <Input
                    id="hero-text"
                    placeholder="Capturing life's most precious moments"
                    value={editedHeroText}
                    onChange={(e) => setEditedHeroText(e.target.value)}
                    data-testid="input-hero-text"
                  />
                  <p className="text-sm text-muted-foreground">
                    The tagline displayed on your homepage hero section
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="welcome-text">Welcome Section Text</Label>
                  <Textarea
                    id="welcome-text"
                    placeholder="Welcome to Southern Grace Photography! We specialize in capturing your most precious moments with a timeless, elegant style..."
                    value={editedWelcomeText}
                    onChange={(e) => setEditedWelcomeText(e.target.value)}
                    className="min-h-32 resize-none"
                    data-testid="input-welcome-text"
                  />
                  <p className="text-sm text-muted-foreground">
                    Introduce your business and photography style (appears after gallery)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-text">Contact Section Description</Label>
                  <Textarea
                    id="contact-text"
                    placeholder="Ready to capture your special moments? Let's start planning your session"
                    value={editedContactText}
                    onChange={(e) => setEditedContactText(e.target.value)}
                    className="min-h-24 resize-none"
                    data-testid="input-contact-text"
                  />
                  <p className="text-sm text-muted-foreground">
                    The description shown above your contact form
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="facebook-url">Facebook URL</Label>
                  <Input
                    id="facebook-url"
                    type="url"
                    placeholder="https://facebook.com/yourbusiness"
                    value={editedFacebookUrl}
                    onChange={(e) => setEditedFacebookUrl(e.target.value)}
                    data-testid="input-facebook-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram-url">Instagram URL</Label>
                  <Input
                    id="instagram-url"
                    type="url"
                    placeholder="https://instagram.com/yourbusiness"
                    value={editedInstagramUrl}
                    onChange={(e) => setEditedInstagramUrl(e.target.value)}
                    data-testid="input-instagram-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter-url">Twitter/X URL</Label>
                  <Input
                    id="twitter-url"
                    type="url"
                    placeholder="https://twitter.com/yourbusiness"
                    value={editedTwitterUrl}
                    onChange={(e) => setEditedTwitterUrl(e.target.value)}
                    data-testid="input-twitter-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pinterest-url">Pinterest URL</Label>
                  <Input
                    id="pinterest-url"
                    type="url"
                    placeholder="https://pinterest.com/yourbusiness"
                    value={editedPinterestUrl}
                    onChange={(e) => setEditedPinterestUrl(e.target.value)}
                    data-testid="input-pinterest-url"
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Leave blank to hide social media icons from your website
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Scheduling Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="scheduling-toggle" className="text-base font-medium">
                    Accept New Bookings
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Toggle off to prevent customers from scheduling new sessions
                  </p>
                </div>
                <Switch
                  id="scheduling-toggle"
                  checked={editedSchedulingEnabled}
                  onCheckedChange={setEditedSchedulingEnabled}
                  data-testid="switch-scheduling"
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {editedPackages.map((pkg, pkgIndex) => (
              <Card key={pkgIndex}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Package {pkgIndex + 1}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removePackage(pkgIndex)}
                      data-testid={`button-remove-package-${pkgIndex}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Package Name</Label>
                      <Input
                        value={pkg.name}
                        onChange={(e) => handlePackageChange(pkgIndex, 'name', e.target.value)}
                        data-testid={`input-package-name-${pkgIndex}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Price ($)</Label>
                      <Input
                        value={pkg.price}
                        onChange={(e) => handlePackageChange(pkgIndex, 'price', e.target.value)}
                        data-testid={`input-package-price-${pkgIndex}`}
                      />
                    </div>
                    <div className="flex items-end">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={pkg.featured || false}
                          onCheckedChange={(checked) => handlePackageChange(pkgIndex, 'featured', checked)}
                          data-testid={`switch-featured-${pkgIndex}`}
                        />
                        <Label>Featured Package</Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Features</Label>
                    {pkg.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex gap-2">
                        <Input
                          value={feature}
                          onChange={(e) => handleFeatureChange(pkgIndex, featureIndex, e.target.value)}
                          placeholder="Feature description"
                          data-testid={`input-feature-${pkgIndex}-${featureIndex}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFeature(pkgIndex, featureIndex)}
                          data-testid={`button-remove-feature-${pkgIndex}-${featureIndex}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addFeature(pkgIndex)}
                      data-testid={`button-add-feature-${pkgIndex}`}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Feature
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              variant="outline"
              onClick={addPackage}
              data-testid="button-add-package"
              className="rounded-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Package
            </Button>
            <Button
              onClick={handleSave}
              data-testid="button-save-settings"
              className="rounded-full"
              disabled={updateSettingsMutation.isPending}
            >
              <Save className="h-4 w-4 mr-2" />
              {updateSettingsMutation.isPending ? "Saving..." : "Save All Changes"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
