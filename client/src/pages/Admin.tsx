// Reference: blueprint:javascript_log_in_with_replit
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import AdminPanel from "@/components/AdminPanel";
import GalleryImageManager from "@/components/GalleryImageManager";
import HeroImageManager from "@/components/HeroImageManager";
import AdminUsersManager from "@/components/AdminUsersManager";
import BookingInquiries from "@/components/BookingInquiries";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Settings } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default function Admin() {
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/admin/login";
      return;
    }
  }, [isAuthenticated, isLoading]);

  const { data: settings, isLoading: settingsLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated || settingsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-4xl font-semibold text-foreground mb-2">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your website content and settings
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              // Try local logout first, fallback to Replit logout
              fetch('/api/admin/logout', { method: 'POST' })
                .then(() => window.location.href = '/api/logout')
                .catch(() => window.location.href = '/api/logout');
            }}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <Tabs defaultValue="packages" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="packages" data-testid="tab-packages">
              Packages & Settings
            </TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">
              Bookings
            </TabsTrigger>
            <TabsTrigger value="gallery" data-testid="tab-gallery">
              Gallery Images
            </TabsTrigger>
            <TabsTrigger value="hero" data-testid="tab-hero">
              Hero Images
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              Admin Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="packages">
            {settings && (
              <AdminPanel
                packages={settings.packages as any}
                onPackagesUpdate={() => {
                  queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
                }}
                schedulingEnabled={settings.schedulingEnabled}
                onSchedulingToggle={() => {
                  queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
                }}
                heroText={settings.heroText}
                welcomeText={settings.welcomeText}
                contactText={settings.contactText}
                businessEmail={settings.businessEmail}
                businessPhone={settings.businessPhone}
                businessAddress={settings.businessAddress}
                businessHours={settings.businessHours}
                facebookUrl={settings.facebookUrl}
                instagramUrl={settings.instagramUrl}
                twitterUrl={settings.twitterUrl}
                pinterestUrl={settings.pinterestUrl}
                onContactInfoUpdate={() => {
                  queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
                }}
              />
            )}
          </TabsContent>

          <TabsContent value="bookings">
            <BookingInquiries />
          </TabsContent>

          <TabsContent value="gallery">
            <GalleryImageManager />
          </TabsContent>

          <TabsContent value="hero">
            <HeroImageManager />
          </TabsContent>

          <TabsContent value="users">
            <AdminUsersManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
