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

export default function GalleryImageManager() {
  const { toast } = useToast();
  const [uploadedURL, setUploadedURL] = useState("");
  const [alt, setAlt] = useState("");
  const [category, setCategory] = useState("Seniors");
  const [order, setOrder] = useState("0");

  const { data: images = [], isLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery-images"],
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  });

  const createImageMutation = useMutation({
    mutationFn: async (data: { imageURL: string; alt: string; category: string; order: string }) => {
      return await apiRequest("POST", "/api/gallery-images", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gallery-images"] });
      setUploadedURL("");
      setAlt("");
      setCategory("Seniors");
      setOrder("0");
      toast({
        title: "Success",
        description: "Gallery image added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add gallery image.",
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
    if (!uploadedURL || !alt || !category) {
      toast({
        title: "Validation error",
        description: "Please upload an image and fill in all fields.",
        variant: "destructive",
      });
      return;
    }
    createImageMutation.mutate({
      imageURL: uploadedURL,
      alt,
      category,
      order,
    });
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading gallery images...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Gallery Image</CardTitle>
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
            <Label htmlFor="alt">Image Description</Label>
            <Input
              id="alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="e.g., Senior portrait with vintage truck"
              data-testid="input-alt"
            />
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category" data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Seniors">Seniors</SelectItem>
                <SelectItem value="Family">Family</SelectItem>
                <SelectItem value="Holiday">Holiday</SelectItem>
                <SelectItem value="Weddings">Weddings</SelectItem>
                <SelectItem value="Newborns">Newborns</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="order">Display Order</Label>
            <Input
              id="order"
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              placeholder="0"
              data-testid="input-order"
            />
          </div>

          <Button
            onClick={handleSave}
            disabled={createImageMutation.isPending}
            data-testid="button-save-image"
          >
            {createImageMutation.isPending ? "Saving..." : "Save Gallery Image"}
          </Button>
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
