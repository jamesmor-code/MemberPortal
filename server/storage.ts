import {
  users,
  documents,
  referrals,
  chatMessages,
  digitalCards,
  type User,
  type UpsertUser,
  type Document,
  type InsertDocument,
  type Referral,
  type InsertReferral,
  type ChatMessage,
  type InsertChatMessage,
  type DigitalCard,
  type InsertDigitalCard,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User>;
  
  // Document operations
  createDocument(document: InsertDocument): Promise<Document>;
  getUserDocuments(userId: string): Promise<Document[]>;
  getDocument(id: string): Promise<Document | undefined>;
  deleteDocument(id: string): Promise<void>;
  
  // Referral operations
  createReferral(referral: InsertReferral): Promise<Referral>;
  getUserReferrals(userId: string): Promise<Referral[]>;
  updateReferralStatus(id: string, status: string, paidAt?: Date): Promise<Referral>;
  
  // Chat operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getUserChatMessages(userId: string): Promise<ChatMessage[]>;
  
  // Digital card operations
  createDigitalCard(card: InsertDigitalCard): Promise<DigitalCard>;
  getUserDigitalCards(userId: string): Promise<DigitalCard[]>;
  getDigitalCard(id: string): Promise<DigitalCard | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        referralCode: userData.referralCode || this.generateReferralCode(),
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Document operations
  async createDocument(document: InsertDocument): Promise<Document> {
    const [doc] = await db
      .insert(documents)
      .values({ ...document, id: randomUUID() })
      .returning();
    return doc;
  }

  async getUserDocuments(userId: string): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.createdAt));
  }

  async getDocument(id: string): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc;
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Referral operations
  async createReferral(referral: InsertReferral): Promise<Referral> {
    const [ref] = await db
      .insert(referrals)
      .values({ ...referral, id: randomUUID() })
      .returning();
    return ref;
  }

  async getUserReferrals(userId: string): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
  }

  async updateReferralStatus(id: string, status: string, paidAt?: Date): Promise<Referral> {
    const [ref] = await db
      .update(referrals)
      .set({ status, paidAt })
      .where(eq(referrals.id, id))
      .returning();
    return ref;
  }

  // Chat operations
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [msg] = await db
      .insert(chatMessages)
      .values({ ...message, id: randomUUID() })
      .returning();
    return msg;
  }

  async getUserChatMessages(userId: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(chatMessages.createdAt);
  }

  // Digital card operations
  async createDigitalCard(card: InsertDigitalCard): Promise<DigitalCard> {
    const [digitalCard] = await db
      .insert(digitalCards)
      .values({ ...card, id: randomUUID() })
      .returning();
    return digitalCard;
  }

  async getUserDigitalCards(userId: string): Promise<DigitalCard[]> {
    return await db
      .select()
      .from(digitalCards)
      .where(and(eq(digitalCards.userId, userId), eq(digitalCards.isActive, true)));
  }

  async getDigitalCard(id: string): Promise<DigitalCard | undefined> {
    const [card] = await db.select().from(digitalCards).where(eq(digitalCards.id, id));
    return card;
  }

  private generateReferralCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}

export const storage = new DatabaseStorage();
