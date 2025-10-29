// Reference: blueprint:javascript_object_storage
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Upload, Check } from "lucide-react";
import type { UploadResult } from "@uppy/core";
import type { HeroImage } from "@shared/schema";

export default function HeroImageManager() {
  const { toast } = useToast();
  const [uploadedURL, setUploadedURL] = useState("");
  const [alt, setAlt] = useState("");
  const [backgroundPosition, setBackgroundPosition] = useState("center 65%");

  const { data: images = [], isLoading } = useQuery<HeroImage[]>({
    queryKey: ["/api/hero-images"],
  });

  const createImageMutation = useMutation({
    mutationFn: async (data: { imageURL: string; alt: string; backgroundPosition?: string; isActive?: boolean }) => {
      return await apiRequest("POST", "/api/hero-images", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images/active"] });
      setUploadedURL("");
      setAlt("");
      setBackgroundPosition("center 65%");
      toast({
        title: "Success",
        description: "Hero image added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add hero image.",
        variant: "destructive",
      });
    },
  });

  const activateImageMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/hero-images/${id}/activate`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      toast({
        title: "Success",
        description: "Hero image activated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to activate hero image.",
        variant: "destructive",
      });
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/hero-images/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      toast({
        title: "Success",
        description: "Hero image deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete hero image.",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload", {});
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful[0]) {
      const uploadURL = result.successful[0].uploadURL as string;
      setUploadedURL(uploadURL);
      toast({
        title: "Upload successful",
        description: "Image uploaded. Fill in the details and save.",
      });
    }
  };

  const handleSave = () => {
    if (!uploadedURL || !alt) {
      toast({
        title: "Validation error",
        description: "Please upload an image and provide a description.",
        variant: "destructive",
      });
      return;
    }
    createImageMutation.mutate({
      imageURL: uploadedURL,
      alt,
      backgroundPosition,
      isActive: images.length === 0, // Auto-activate if it's the first image
    });
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading hero images...</div>;
  }

  const activeImage = images.find(img => img.isActive);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Hero Image</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Upload Image</Label>
            <div className="mt-2">
              <ObjectUploader
                maxNumberOfFiles={1}
                maxFileSize={10485760}
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonVariant="outline"
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploadedURL ? "Change Image" : "Upload Image"}
              </ObjectUploader>
            </div>
            {uploadedURL && (
              <p className="text-sm text-muted-foreground mt-2">
                ✓ Image uploaded successfully
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="hero-alt">Image Description</Label>
            <Input
              id="hero-alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="e.g., Senior portrait with rustic background"
              data-testid="input-hero-alt"
            />
          </div>

          <div>
            <Label htmlFor="hero-bg-position">Background Position</Label>
            <Input
              id="hero-bg-position"
              value={backgroundPosition}
              onChange={(e) => setBackgroundPosition(e.target.value)}
              placeholder="e.g., center 65%, center top, left center"
              data-testid="input-hero-bg-position"
            />
            <p className="text-xs text-muted-foreground mt-1">
              CSS background-position value (e.g., "center 65%" or "center top")
            </p>
          </div>

          <Button
            onClick={handleSave}
            disabled={createImageMutation.isPending}
            data-testid="button-save-hero"
          >
            {createImageMutation.isPending ? "Saving..." : "Save Hero Image"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Hero Images ({images.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {activeImage && (
            <div className="mb-4 p-4 bg-primary/10 rounded-md">
              <p className="text-sm font-medium">
                Currently Active: {activeImage.alt}
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {images.map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-[16/9] bg-muted rounded-md overflow-hidden">
                  <img
                    src={image.url}
                    alt={image.alt}
                    className="w-full h-full object-cover"
                    data-testid={`hero-image-${image.id}`}
                  />
                  {image.isActive && (
                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">
                      Active
                    </div>
                  )}
                </div>
                <div className="mt-2 flex justify-between items-start gap-2">
                  <p className="text-sm font-medium flex-1">{image.alt}</p>
                  <div className="flex gap-2">
                    {!image.isActive && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => activateImageMutation.mutate(image.id)}
                        disabled={activateImageMutation.isPending}
                        data-testid={`button-activate-${image.id}`}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Set Active
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteImageMutation.mutate(image.id)}
                      disabled={deleteImageMutation.isPending}
                      data-testid={`button-delete-hero-${image.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
