// Reference: blueprint:javascript_log_in_with_replit and blueprint:javascript_object_storage
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { 
  insertContactSchema, 
  insertSettingsSchema, 
  insertGalleryImageSchema,
  insertHeroImageSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Object storage upload/download endpoints (Reference: blueprint:javascript_object_storage)
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Contact form submission (public)
  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validatedData);
      res.json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create contact" });
      }
    }
  });

  // Get all contact submissions (protected)
  app.get("/api/contacts", isAuthenticated, async (_req, res) => {
    try {
      const contacts = await storage.getAllContacts();
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  // Get settings (public - packages and scheduling)
  app.get("/api/settings", async (_req, res) => {
    try {
      const settings = await storage.getSettings();
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // Update settings (protected)
  app.put("/api/settings", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertSettingsSchema.parse(req.body);
      
      // Normalize null contact fields to empty strings to ensure consistent storage and display
      const normalizedData = {
        ...validatedData,
        businessEmail: validatedData.businessEmail || "",
        businessPhone: validatedData.businessPhone || "",
        businessAddress: validatedData.businessAddress || "",
      };
      
      const settings = await storage.updateSettings(normalizedData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update settings" });
      }
    }
  });

  // Gallery image routes (public read, protected write)
  app.get("/api/gallery-images", async (_req, res) => {
    try {
      const images = await storage.getAllGalleryImages();
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch gallery images" });
    }
  });

  app.post("/api/gallery-images", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!req.body.imageURL) {
        return res.status(400).json({ error: "imageURL is required" });
      }
      if (!req.body.alt || !req.body.category) {
        return res.status(400).json({ error: "alt and category are required" });
      }

      const objectStorageService = new ObjectStorageService();
      const normalizedPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.imageURL,
        {
          owner: userId,
          visibility: "public",
        },
      );

      const image = await storage.createGalleryImage({
        url: normalizedPath,
        alt: req.body.alt,
        category: req.body.category,
        order: req.body.order || "0",
      });
      res.json(image);
    } catch (error) {
      console.error("Error creating gallery image:", error);
      res.status(500).json({ error: "Failed to create gallery image" });
    }
  });

  app.patch("/api/gallery-images/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const image = await storage.updateGalleryImage(id, req.body);
      res.json(image);
    } catch (error) {
      res.status(500).json({ error: "Failed to update gallery image" });
    }
  });

  app.delete("/api/gallery-images/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteGalleryImage(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete gallery image" });
    }
  });

  // Hero image routes (public read, protected write)
  app.get("/api/hero-images", async (_req, res) => {
    try {
      const images = await storage.getAllHeroImages();
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch hero images" });
    }
  });

  app.get("/api/hero-images/active", async (_req, res) => {
    try {
      const image = await storage.getActiveHeroImage();
      res.json(image);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active hero image" });
    }
  });

  app.post("/api/hero-images", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!req.body.imageURL) {
        return res.status(400).json({ error: "imageURL is required" });
      }
      if (!req.body.alt) {
        return res.status(400).json({ error: "alt is required" });
      }

      const objectStorageService = new ObjectStorageService();
      const normalizedPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.imageURL,
        {
          owner: userId,
          visibility: "public",
        },
      );

      const image = await storage.createHeroImage({
        url: normalizedPath,
        alt: req.body.alt,
        backgroundPosition: req.body.backgroundPosition || "center 65%",
        isActive: req.body.isActive ?? false,
      });
      res.json(image);
    } catch (error) {
      console.error("Error creating hero image:", error);
      res.status(500).json({ error: "Failed to create hero image" });
    }
  });

  app.patch("/api/hero-images/:id/activate", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const image = await storage.setActiveHeroImage(id);
      res.json(image);
    } catch (error) {
      res.status(500).json({ error: "Failed to activate hero image" });
    }
  });

  app.delete("/api/hero-images/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteHeroImage(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete hero image" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
