// Reference: blueprint:javascript_log_in_with_replit and blueprint:javascript_object_storage
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { emailService } from "./services/emailService";
import { 
  insertContactSchema, 
  insertSettingsSchema, 
  insertGalleryImageSchema,
  insertHeroImageSchema,
  insertAdminUserSchema
} from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcryptjs";
import passport from "passport";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Object storage upload/download endpoints (Reference: blueprint:javascript_object_storage)
  // Public access for uploaded images (hero and gallery images)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const user = req.user as any;
    const userId = user?.claims?.sub;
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
      const sessionUser = req.user as any;
      
      // Check if this is a local admin user
      if (sessionUser?.adminUser) {
        return res.json({
          id: sessionUser.adminUser.id,
          username: sessionUser.adminUser.username,
          isAdminUser: true,
        });
      }
      
      // Otherwise, it's a Replit Auth user
      const userId = sessionUser.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Admin user authentication routes
  app.post('/api/admin/login', (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ error: "Authentication error" });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || "Invalid credentials" });
      }
      req.logIn(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Login failed" });
        }
        return res.json({ success: true, user: user.adminUser });
      });
    })(req, res, next);
  });

  app.post('/api/admin/logout', (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  // Admin user management routes (protected)
  app.post('/api/admin/users', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAdminUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUser = await storage.getAdminUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }
      
      // Hash the password
      const passwordHash = await bcrypt.hash(validatedData.password, 10);
      
      // Create the user
      const adminUser = await storage.createAdminUser(validatedData.username, passwordHash);
      
      // Return user without password hash
      res.json({
        id: adminUser.id,
        username: adminUser.username,
        createdAt: adminUser.createdAt,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        console.error("Error creating admin user:", error);
        res.status(500).json({ error: "Failed to create admin user" });
      }
    }
  });

  app.get('/api/admin/users', isAuthenticated, async (_req, res) => {
    try {
      const adminUsers = await storage.getAllAdminUsers();
      
      // Return users without password hashes
      const sanitizedUsers = adminUsers.map(user => ({
        id: user.id,
        username: user.username,
        createdAt: user.createdAt,
      }));
      
      res.json(sanitizedUsers);
    } catch (error) {
      console.error("Error fetching admin users:", error);
      res.status(500).json({ error: "Failed to fetch admin users" });
    }
  });

  app.delete('/api/admin/users/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteAdminUser(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting admin user:", error);
      res.status(500).json({ error: "Failed to delete admin user" });
    }
  });

  // Contact form submission (public)
  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validatedData);
      
      // Send email notification to business email
      try {
        const settings = await storage.getSettings();
        const businessEmail = settings?.businessEmail || 'Lorettogirl101@yahoo.com';
        
        await emailService.sendBookingNotification(businessEmail, {
          customerName: validatedData.name,
          customerEmail: validatedData.email,
          customerPhone: validatedData.phone,
          selectedPackage: validatedData.selectedPackage,
          preferredDate: validatedData.preferredDate || undefined,
          message: validatedData.message,
        });
      } catch (emailError) {
        console.error("Failed to send email notification:", emailError);
        // Don't fail the contact submission if email fails
      }
      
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

  // Delete contact submission (protected)
  app.delete("/api/contacts/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteContact(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ error: "Failed to delete contact" });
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
      const user = req.user as any;
      const userId = user?.claims?.sub;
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

  app.post("/api/gallery-images/batch", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      const images = req.body.images;
      
      if (!Array.isArray(images) || images.length === 0) {
        return res.status(400).json({ error: "images array is required" });
      }

      // Validate each image has required fields
      for (const img of images) {
        if (!img.imageURL || !img.alt || !img.category) {
          return res.status(400).json({ error: "Each image requires imageURL, alt, and category" });
        }
      }

      const objectStorageService = new ObjectStorageService();
      
      // Set ACL for all images and prepare data for batch insert
      const preparedImages = await Promise.all(
        images.map(async (img: any) => {
          const normalizedPath = await objectStorageService.trySetObjectEntityAclPolicy(
            img.imageURL,
            {
              owner: userId,
              visibility: "public",
            },
          );
          return {
            url: normalizedPath,
            alt: img.alt,
            category: img.category,
            order: img.order || "0",
          };
        })
      );

      const createdImages = await storage.createGalleryImagesBatch(preparedImages);
      res.json(createdImages);
    } catch (error) {
      console.error("Error creating gallery images batch:", error);
      res.status(500).json({ error: "Failed to create gallery images" });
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
      const user = req.user as any;
      const userId = user?.claims?.sub;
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
        backgroundSize: req.body.backgroundSize || "100%",
        isActive: req.body.isActive ?? false,
      });
      res.json(image);
    } catch (error) {
      console.error("Error creating hero image:", error);
      res.status(500).json({ error: "Failed to create hero image" });
    }
  });

  app.patch("/api/hero-images/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const image = await storage.updateHeroImage(id, {
        backgroundPosition: req.body.backgroundPosition,
        backgroundSize: req.body.backgroundSize,
      });
      res.json(image);
    } catch (error) {
      res.status(500).json({ error: "Failed to update hero image" });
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

  // Utility endpoint to fix ACL policies for existing images
  app.post("/api/admin/fix-image-acls", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub || user?.adminUser?.id || "system";
      const objectStorageService = new ObjectStorageService();
      
      // Fix hero images
      const heroImages = await storage.getAllHeroImages();
      for (const image of heroImages) {
        try {
          await objectStorageService.trySetObjectEntityAclPolicy(
            image.url,
            {
              owner: userId,
              visibility: "public",
            }
          );
        } catch (error) {
          console.error(`Failed to update ACL for hero image ${image.id}:`, error);
        }
      }
      
      // Fix gallery images
      const galleryImages = await storage.getAllGalleryImages();
      for (const image of galleryImages) {
        try {
          await objectStorageService.trySetObjectEntityAclPolicy(
            image.url,
            {
              owner: userId,
              visibility: "public",
            }
          );
        } catch (error) {
          console.error(`Failed to update ACL for gallery image ${image.id}:`, error);
        }
      }
      
      res.json({ 
        success: true, 
        message: `Fixed ACL policies for ${heroImages.length} hero images and ${galleryImages.length} gallery images` 
      });
    } catch (error) {
      console.error("Error fixing image ACLs:", error);
      res.status(500).json({ error: "Failed to fix image ACLs" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
