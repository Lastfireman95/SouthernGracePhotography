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
import { Trash2, Upload, Check, Edit } from "lucide-react";
import type { UploadResult } from "@uppy/core";
import type { HeroImage } from "@shared/schema";
import HeroImagePositionEditor from "./HeroImagePositionEditor";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function HeroImageManager() {
  const { toast } = useToast();
  const [uploadedURL, setUploadedURL] = useState("");
  const [alt, setAlt] = useState("");
  const [backgroundPosition, setBackgroundPosition] = useState("center 65%");
  const [backgroundSize, setBackgroundSize] = useState("100%");
  const [editingImage, setEditingImage] = useState<HeroImage | null>(null);
  const [editPosition, setEditPosition] = useState("center 65%");
  const [editSize, setEditSize] = useState("100%");

  const { data: images = [], isLoading } = useQuery<HeroImage[]>({
    queryKey: ["/api/hero-images"],
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  });

  const createImageMutation = useMutation({
    mutationFn: async (data: { imageURL: string; alt: string; backgroundPosition?: string; backgroundSize?: string; isActive?: boolean }) => {
      return await apiRequest("POST", "/api/hero-images", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images/active"] });
      setUploadedURL("");
      setAlt("");
      setBackgroundPosition("center 65%");
      setBackgroundSize("100%");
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

  const updateImageMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { backgroundPosition?: string; backgroundSize?: string } }) => {
      return await apiRequest("PATCH", `/api/hero-images/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images/active"] });
      setEditingImage(null);
      toast({
        title: "Success",
        description: "Hero image updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update hero image.",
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
      backgroundSize,
      isActive: images.length === 0, // Auto-activate if it's the first image
    });
  };

  const handlePositionChange = (position: string, scale: number) => {
    setBackgroundPosition(position);
    setBackgroundSize(`${scale}%`);
  };

  const handleEditPositionChange = (position: string, scale: number) => {
    setEditPosition(position);
    setEditSize(`${scale}%`);
  };

  const handleSaveEditedPosition = () => {
    if (!editingImage) return;
    updateImageMutation.mutate({
      id: editingImage.id,
      data: {
        backgroundPosition: editPosition,
        backgroundSize: editSize,
      },
    });
  };

  const handleOpenEditDialog = (image: HeroImage) => {
    setEditingImage(image);
    setEditPosition(image.backgroundPosition);
    setEditSize(image.backgroundSize || "100%");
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
                buttonVariant="default"
                buttonClassName="bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium"
              >
                <Upload className="w-5 h-5 mr-2" />
                {uploadedURL ? "Change Image" : "Browse Files to Upload"}
              </ObjectUploader>
            </div>
            {uploadedURL && (
              <p className="text-sm text-green-600 dark:text-green-400 mt-2 font-medium">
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

          {uploadedURL && (
            <HeroImagePositionEditor
              imageUrl={uploadedURL}
              initialPosition={backgroundPosition}
              initialSize={backgroundSize}
              onPositionChange={handlePositionChange}
            />
          )}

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
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenEditDialog(image)}
                      data-testid={`button-edit-position-${image.id}`}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Position
                    </Button>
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

      {/* Edit Position Dialog */}
      <Dialog open={!!editingImage} onOpenChange={(open) => !open && setEditingImage(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Adjust Image Position & Size</DialogTitle>
          </DialogHeader>
          {editingImage && (
            <div className="space-y-4">
              <HeroImagePositionEditor
                imageUrl={editingImage.url}
                initialPosition={editPosition}
                initialSize={editSize}
                onPositionChange={handleEditPositionChange}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setEditingImage(null)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveEditedPosition}
                  disabled={updateImageMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {updateImageMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
