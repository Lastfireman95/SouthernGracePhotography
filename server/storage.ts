// Reference: blueprint:javascript_log_in_with_replit and blueprint:javascript_database
import { 
  users,
  adminUsers,
  galleryImages,
  heroImages,
  contactSubmissions,
  settings,
  type User,
  type UpsertUser,
  type AdminUser,
  type InsertAdminUser,
  type Contact,
  type InsertContact,
  type Settings,
  type InsertSettings,
  type GalleryImage,
  type InsertGalleryImage,
  type HeroImage,
  type InsertHeroImage
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Admin user operations (username/password authentication)
  createAdminUser(username: string, passwordHash: string): Promise<AdminUser>;
  getAdminUserByUsername(username: string): Promise<AdminUser | undefined>;
  getAllAdminUsers(): Promise<AdminUser[]>;
  deleteAdminUser(id: string): Promise<void>;
  
  // Contact operations
  createContact(contact: InsertContact): Promise<Contact>;
  getAllContacts(): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  deleteContact(id: string): Promise<void>;
  
  // Settings operations
  getSettings(): Promise<Settings | undefined>;
  updateSettings(settings: InsertSettings): Promise<Settings>;
  
  // Gallery image operations
  createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage>;
  createGalleryImagesBatch(images: InsertGalleryImage[]): Promise<GalleryImage[]>;
  getAllGalleryImages(): Promise<GalleryImage[]>;
  getGalleryImage(id: string): Promise<GalleryImage | undefined>;
  updateGalleryImage(id: string, image: Partial<InsertGalleryImage>): Promise<GalleryImage>;
  deleteGalleryImage(id: string): Promise<void>;
  
  // Hero image operations
  createHeroImage(image: InsertHeroImage): Promise<HeroImage>;
  updateHeroImage(id: string, updates: { backgroundPosition?: string; backgroundSize?: string }): Promise<HeroImage>;
  getAllHeroImages(): Promise<HeroImage[]>;
  getActiveHeroImage(): Promise<HeroImage | undefined>;
  setActiveHeroImage(id: string): Promise<HeroImage>;
  deleteHeroImage(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Admin user operations (username/password authentication)
  async createAdminUser(username: string, passwordHash: string): Promise<AdminUser> {
    const [adminUser] = await db
      .insert(adminUsers)
      .values({ username, passwordHash })
      .returning();
    return adminUser;
  }

  async getAdminUserByUsername(username: string): Promise<AdminUser | undefined> {
    const [adminUser] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.username, username));
    return adminUser;
  }

  async getAllAdminUsers(): Promise<AdminUser[]> {
    return await db
      .select()
      .from(adminUsers)
      .orderBy(desc(adminUsers.createdAt));
  }

  async deleteAdminUser(id: string): Promise<void> {
    await db.delete(adminUsers).where(eq(adminUsers.id, id));
  }

  // Contact operations
  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db
      .insert(contactSubmissions)
      .values(insertContact)
      .returning();
    return contact;
  }

  async getAllContacts(): Promise<Contact[]> {
    return await db
      .select()
      .from(contactSubmissions)
      .orderBy(desc(contactSubmissions.createdAt));
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const [contact] = await db
      .select()
      .from(contactSubmissions)
      .where(eq(contactSubmissions.id, id));
    return contact;
  }

  async deleteContact(id: string): Promise<void> {
    await db.delete(contactSubmissions).where(eq(contactSubmissions.id, id));
  }

  // Settings operations
  async getSettings(): Promise<Settings | undefined> {
    const [settingsRow] = await db.select().from(settings).limit(1);
    
    // If no settings exist, create default settings
    if (!settingsRow) {
      const defaultSettings: InsertSettings = {
        schedulingEnabled: true,
        heroText: "Capturing life's most precious moments",
        welcomeText: "Welcome to Southern Grace Photography! We specialize in capturing your most precious moments with a timeless, elegant style. Every photo tells a story, and we're here to help you preserve yours beautifully.",
        contactText: "Ready to capture your special moments? Let's start planning your session",
        packages: [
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
        ],
      };
      return await this.updateSettings(defaultSettings);
    }
    
    return settingsRow;
  }

  async updateSettings(insertSettings: InsertSettings): Promise<Settings> {
    const [existingRow] = await db.select().from(settings).limit(1);
    
    if (existingRow) {
      // NOTE: Explicitly setting individual fields instead of spreading insertSettings
      // to ensure JSONB columns are properly updated by Drizzle ORM
      // If new columns are added to settings table, they must be added here
      const [updated] = await db
        .update(settings)
        .set({
          schedulingEnabled: insertSettings.schedulingEnabled,
          packages: insertSettings.packages,
          heroText: insertSettings.heroText,
          welcomeText: insertSettings.welcomeText,
          contactText: insertSettings.contactText,
          businessEmail: insertSettings.businessEmail,
          businessPhone: insertSettings.businessPhone,
          businessAddress: insertSettings.businessAddress,
          businessHours: insertSettings.businessHours,
          facebookUrl: insertSettings.facebookUrl,
          instagramUrl: insertSettings.instagramUrl,
          twitterUrl: insertSettings.twitterUrl,
          pinterestUrl: insertSettings.pinterestUrl,
        })
        .where(eq(settings.id, existingRow.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(settings)
        .values(insertSettings)
        .returning();
      return created;
    }
  }

  // Gallery image operations
  async createGalleryImage(insertImage: InsertGalleryImage): Promise<GalleryImage> {
    const [image] = await db
      .insert(galleryImages)
      .values(insertImage)
      .returning();
    return image;
  }

  async createGalleryImagesBatch(insertImages: InsertGalleryImage[]): Promise<GalleryImage[]> {
    if (insertImages.length === 0) {
      return [];
    }
    const images = await db
      .insert(galleryImages)
      .values(insertImages)
      .returning();
    return images;
  }

  async getAllGalleryImages(): Promise<GalleryImage[]> {
    return await db
      .select()
      .from(galleryImages)
      .orderBy(galleryImages.order);
  }

  async getGalleryImage(id: string): Promise<GalleryImage | undefined> {
    const [image] = await db
      .select()
      .from(galleryImages)
      .where(eq(galleryImages.id, id));
    return image;
  }

  async updateGalleryImage(id: string, imageData: Partial<InsertGalleryImage>): Promise<GalleryImage> {
    const [updated] = await db
      .update(galleryImages)
      .set(imageData)
      .where(eq(galleryImages.id, id))
      .returning();
    return updated;
  }

  async deleteGalleryImage(id: string): Promise<void> {
    await db.delete(galleryImages).where(eq(galleryImages.id, id));
  }

  // Hero image operations
  async createHeroImage(insertImage: InsertHeroImage): Promise<HeroImage> {
    const [image] = await db
      .insert(heroImages)
      .values(insertImage)
      .returning();
    return image;
  }

  async updateHeroImage(id: string, updates: { backgroundPosition?: string; backgroundSize?: string }): Promise<HeroImage> {
    const [updated] = await db
      .update(heroImages)
      .set(updates)
      .where(eq(heroImages.id, id))
      .returning();
    return updated;
  }

  async getAllHeroImages(): Promise<HeroImage[]> {
    return await db
      .select()
      .from(heroImages)
      .orderBy(desc(heroImages.createdAt));
  }

  async getActiveHeroImage(): Promise<HeroImage | undefined> {
    const [image] = await db
      .select()
      .from(heroImages)
      .where(eq(heroImages.isActive, true))
      .limit(1);
    return image;
  }

  async setActiveHeroImage(id: string): Promise<HeroImage> {
    // First, deactivate all hero images
    await db
      .update(heroImages)
      .set({ isActive: false });
    
    // Then activate the selected one
    const [activated] = await db
      .update(heroImages)
      .set({ isActive: true })
      .where(eq(heroImages.id, id))
      .returning();
    return activated;
  }

  async deleteHeroImage(id: string): Promise<void> {
    await db.delete(heroImages).where(eq(heroImages.id, id));
  }
}

export const storage = new DatabaseStorage();
