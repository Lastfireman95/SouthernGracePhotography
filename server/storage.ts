import { type Contact, type InsertContact, type Settings, type InsertSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createContact(contact: InsertContact): Promise<Contact>;
  getAllContacts(): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  
  getSettings(): Promise<Settings | undefined>;
  updateSettings(settings: InsertSettings): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private contacts: Map<string, Contact>;
  private settings: Settings | undefined;

  constructor() {
    this.contacts = new Map();
    this.settings = {
      id: randomUUID(),
      schedulingEnabled: true,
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
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = randomUUID();
    const contact: Contact = {
      ...insertContact,
      preferredDate: insertContact.preferredDate ?? null,
      id,
      createdAt: new Date(),
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async getAllContacts(): Promise<Contact[]> {
    return Array.from(this.contacts.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getContact(id: string): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async getSettings(): Promise<Settings | undefined> {
    return this.settings;
  }

  async updateSettings(insertSettings: InsertSettings): Promise<Settings> {
    if (this.settings) {
      this.settings = {
        id: this.settings.id,
        schedulingEnabled: insertSettings.schedulingEnabled ?? this.settings.schedulingEnabled,
        packages: insertSettings.packages,
      };
    } else {
      this.settings = {
        id: randomUUID(),
        schedulingEnabled: insertSettings.schedulingEnabled ?? true,
        packages: insertSettings.packages,
      };
    }
    return this.settings;
  }
}

export const storage = new MemStorage();
