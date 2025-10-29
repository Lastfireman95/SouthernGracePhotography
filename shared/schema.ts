import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Reference: blueprint:javascript_log_in_with_replit - Session storage table
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Reference: blueprint:javascript_log_in_with_replit - User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Admin users table for username/password authentication
export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").unique().notNull(),
  passwordHash: varchar("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  passwordHash: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;

// Gallery images table for managing photo gallery
export const galleryImages = pgTable("gallery_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  category: text("category").notNull(),
  order: text("order").notNull().default("0"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertGalleryImageSchema = createInsertSchema(galleryImages).omit({
  id: true,
  createdAt: true,
});

export type InsertGalleryImage = z.infer<typeof insertGalleryImageSchema>;
export type GalleryImage = typeof galleryImages.$inferSelect;

// Hero/background images table for home page
export const heroImages = pgTable("hero_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  backgroundPosition: text("background_position").notNull().default("center 65%"),
  backgroundSize: text("background_size").notNull().default("100%"),
  isActive: boolean("is_active").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertHeroImageSchema = createInsertSchema(heroImages).omit({
  id: true,
  createdAt: true,
});

export type InsertHeroImage = z.infer<typeof insertHeroImageSchema>;
export type HeroImage = typeof heroImages.$inferSelect;

export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  selectedPackage: text("selected_package").notNull(),
  preferredDate: text("preferred_date"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const insertContactSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
});

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contactSubmissions.$inferSelect;

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  schedulingEnabled: boolean("scheduling_enabled").notNull().default(true),
  packages: jsonb("packages").notNull(),
  heroText: text("hero_text"),
  welcomeText: text("welcome_text"),
  contactText: text("contact_text"),
  businessEmail: text("business_email"),
  businessPhone: text("business_phone"),
  businessAddress: text("business_address"),
  businessHours: text("business_hours"),
  facebookUrl: text("facebook_url"),
  instagramUrl: text("instagram_url"),
  twitterUrl: text("twitter_url"),
  pinterestUrl: text("pinterest_url"),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
}).extend({
  heroText: z.union([
    z.string().max(200, "Hero text is too long"),
    z.literal(""),
    z.null(),
  ]).optional(),
  welcomeText: z.union([
    z.string().max(1000, "Welcome text is too long"),
    z.literal(""),
    z.null(),
  ]).optional(),
  contactText: z.union([
    z.string().max(500, "Contact text is too long"),
    z.literal(""),
    z.null(),
  ]).optional(),
  businessEmail: z.union([
    z.string().email("Please enter a valid email address"),
    z.literal(""),
    z.null(),
  ]).optional(),
  businessPhone: z.union([
    z.string()
      .regex(/^[\d\s\(\)\-\+\.]+$/, "Please enter a valid phone number")
      .min(10, "Phone number must be at least 10 digits")
      .max(20, "Phone number is too long"),
    z.literal(""),
    z.null(),
  ]).optional(),
  businessAddress: z.union([
    z.string().max(200, "Address is too long"),
    z.literal(""),
    z.null(),
  ]).optional(),
  businessHours: z.union([
    z.string().max(500, "Business hours text is too long"),
    z.literal(""),
    z.null(),
  ]).optional(),
  facebookUrl: z.union([
    z.string().url("Please enter a valid URL"),
    z.literal(""),
    z.null(),
  ]).optional(),
  instagramUrl: z.union([
    z.string().url("Please enter a valid URL"),
    z.literal(""),
    z.null(),
  ]).optional(),
  twitterUrl: z.union([
    z.string().url("Please enter a valid URL"),
    z.literal(""),
    z.null(),
  ]).optional(),
  pinterestUrl: z.union([
    z.string().url("Please enter a valid URL"),
    z.literal(""),
    z.null(),
  ]).optional(),
});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
