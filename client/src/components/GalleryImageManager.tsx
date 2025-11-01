// Reference: blueprint:javascript_object_storage
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Upload } from "lucide-react";
import type { UploadResult } from "@uppy/core";
import type { GalleryImage } from "@shared/schema";

interface UploadedImage {
  url: string;
  alt: string;
  category: string;
  order: string;
}

export default function GalleryImageManager() {
  const { toast } = useToast();
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);

  const { data: images = [], isLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery-images"],
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  });

  const createImagesBatchMutation = useMutation({
    mutationFn: async (data: { images: { imageURL: string; alt: string; category: string; order: string }[] }) => {
      return await apiRequest("POST", "/api/gallery-images/batch", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery-images"] });
      setUploadedImages([]);
      toast({
        title: "Success",
        description: "Gallery images added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add gallery images.",
        variant: "destructive",
      });
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/gallery-images/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery-images"] });
      toast({
        title: "Success",
        description: "Gallery image deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete gallery image.",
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
    if (result.successful && result.successful.length > 0) {
      const newImages = result.successful.map((file, index) => ({
        url: file.uploadURL as string,
        alt: "",
        category: "Seniors",
        order: String(index),
      }));
      setUploadedImages(newImages);
      toast({
        title: "Upload successful",
        description: `${result.successful.length} image(s) uploaded. Fill in the details and save.`,
      });
    }
  };

  const updateImageField = (index: number, field: keyof UploadedImage, value: string) => {
    setUploadedImages(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeUploadedImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveAll = () => {
    if (uploadedImages.length === 0) {
      toast({
        title: "No images",
        description: "Please upload images first.",
        variant: "destructive",
      });
      return;
    }

    // Validate all images have descriptions
    const incompleteImages = uploadedImages.filter(img => !img.alt);
    if (incompleteImages.length > 0) {
      toast({
        title: "Validation error",
        description: "Please add descriptions for all images.",
        variant: "destructive",
      });
      return;
    }

    createImagesBatchMutation.mutate({
      images: uploadedImages.map(img => ({
        imageURL: img.url,
        alt: img.alt,
        category: img.category,
        order: img.order,
      })),
    });
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading gallery images...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Gallery Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Upload Images (up to 10)</Label>
            <div className="mt-2">
              <ObjectUploader
                maxNumberOfFiles={10}
                maxFileSize={10485760}
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonVariant="default"
                buttonClassName="bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium"
              >
                <Upload className="w-5 h-5 mr-2" />
                Browse Files to Upload
              </ObjectUploader>
            </div>
            {uploadedImages.length > 0 && (
              <p className="text-sm text-green-600 dark:text-green-400 mt-2 font-medium">
                ✓ {uploadedImages.length} image(s) uploaded
              </p>
            )}
          </div>

          {uploadedImages.length > 0 && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Uploaded Images ({uploadedImages.length})</h3>
                <Button
                  onClick={handleSaveAll}
                  disabled={createImagesBatchMutation.isPending}
                  data-testid="button-save-all"
                >
                  {createImagesBatchMutation.isPending ? "Saving..." : `Save All ${uploadedImages.length} Images`}
                </Button>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {uploadedImages.map((image, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex gap-4">
                      <div className="w-32 h-32 flex-shrink-0 bg-muted rounded-md overflow-hidden">
                        <img
                          src={image.url}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div>
                          <Label htmlFor={`alt-${index}`}>Description *</Label>
                          <Input
                            id={`alt-${index}`}
                            value={image.alt}
                            onChange={(e) => updateImageField(index, "alt", e.target.value)}
                            placeholder="e.g., Senior portrait with vintage truck"
                            data-testid={`input-alt-${index}`}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label htmlFor={`category-${index}`}>Category</Label>
                            <Select 
                              value={image.category} 
                              onValueChange={(value) => updateImageField(index, "category", value)}
                            >
                              <SelectTrigger id={`category-${index}`} data-testid={`select-category-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Seniors">Seniors</SelectItem>
                                <SelectItem value="Family">Family</SelectItem>
                                <SelectItem value="Maternity">Maternity</SelectItem>
                                <SelectItem value="Holiday">Holiday</SelectItem>
                                <SelectItem value="Weddings">Weddings</SelectItem>
                                <SelectItem value="Newborns">Newborns</SelectItem>
                                <SelectItem value="Sports">Sports</SelectItem>
                                <SelectItem value="Formal">Formal</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor={`order-${index}`}>Order</Label>
                            <Input
                              id={`order-${index}`}
                              type="number"
                              value={image.order}
                              onChange={(e) => updateImageField(index, "order", e.target.value)}
                              data-testid={`input-order-${index}`}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeUploadedImage(index)}
                          data-testid={`button-remove-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Gallery Images ({images.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-[4/3] bg-muted rounded-md overflow-hidden">
                  <img
                    src={image.url}
                    alt={image.alt}
                    className="w-full h-full object-cover"
                    data-testid={`image-${image.id}`}
                  />
                </div>
                <div className="mt-2 flex justify-between items-start">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{image.alt}</p>
                    <p className="text-xs text-muted-foreground">{image.category}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteImageMutation.mutate(image.id)}
                    disabled={deleteImageMutation.isPending}
                    data-testid={`button-delete-${image.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
