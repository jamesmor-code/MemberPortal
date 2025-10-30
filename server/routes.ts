import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import path from "path";
import fs from "fs";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertDocumentSchema, insertChatMessageSchema, insertFamilyMemberSchema, insertCompanyPaymentSchema } from "@shared/schema";
import { getMembershipLimits } from "@shared/membershipLimits";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
});

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create default digital cards if they don't exist
      const digitalCards = await storage.getUserDigitalCards(userId);
      if (digitalCards.length === 0) {
        await storage.createDigitalCard({
          userId,
          cardType: 'membership',
          cardNumber: `MP-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        });
        
        await storage.createDigitalCard({
          userId,
          cardType: 'drug_discount',
          cardNumber: `RX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          groupNumber: 'RXGRP001',
          binNumber: '123456',
        });
      }

      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.put('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.updateUser(userId, req.body);
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Document routes
  app.get('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documents = await storage.getUserDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post('/api/documents/upload', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const document = await storage.createDocument({
        userId,
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        uploadPath: file.path,
      });

      res.json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  app.get('/api/documents/:id/download', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const document = await storage.getDocument(req.params.id);

      if (!document || document.userId !== userId) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.download(document.uploadPath, document.originalName);
    } catch (error) {
      console.error("Error downloading document:", error);
      res.status(500).json({ message: "Failed to download document" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const document = await storage.getDocument(req.params.id);

      if (!document || document.userId !== userId) {
        return res.status(404).json({ message: "Document not found" });
      }

      // Delete file from filesystem
      if (fs.existsSync(document.uploadPath)) {
        fs.unlinkSync(document.uploadPath);
      }

      await storage.deleteDocument(req.params.id);
      res.json({ message: "Document deleted successfully" });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Digital cards routes
  app.get('/api/digital-cards', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cards = await storage.getUserDigitalCards(userId);
      res.json(cards);
    } catch (error) {
      console.error("Error fetching digital cards:", error);
      res.status(500).json({ message: "Failed to fetch digital cards" });
    }
  });

  // Referral routes
  app.get('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const referrals = await storage.getUserReferrals(userId);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const referral = await storage.createReferral({
        referrerId: userId,
        referredEmail: req.body.email,
      });
      res.json(referral);
    } catch (error) {
      console.error("Error creating referral:", error);
      res.status(500).json({ message: "Failed to create referral" });
    }
  });

  // Chat routes
  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getUserChatMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  // Family member routes
  app.get('/api/family-members', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const members = await storage.getUserFamilyMembers(userId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching family members:", error);
      res.status(500).json({ message: "Failed to fetch family members" });
    }
  });

  app.post('/api/family-members', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user's membership level
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get existing family members
      const existingMembers = await storage.getUserFamilyMembers(userId);
      const membershipLimits = getMembershipLimits(user.membershipLevel || 'Single');

      // Check if user can add more members
      if (existingMembers.length >= membershipLimits.maxMembers) {
        return res.status(400).json({ 
          message: `Your ${user.membershipLevel} membership does not allow adding more family members` 
        });
      }

      // Check if relationship is allowed
      if (!membershipLimits.allowedRelationships.includes(req.body.relationship)) {
        return res.status(400).json({ 
          message: `Your ${user.membershipLevel} membership does not allow adding ${req.body.relationship} relationship` 
        });
      }

      // For Couple membership, ensure only one spouse
      if (req.body.relationship === 'spouse') {
        const hasSpouse = existingMembers.some((m: any) => m.relationship === 'spouse');
        if (hasSpouse && membershipLimits.maxMembers === 1) {
          return res.status(400).json({ 
            message: "Couple membership allows only one spouse" 
          });
        }
      }

      const validatedData = insertFamilyMemberSchema.parse({ ...req.body, userId });
      const member = await storage.createFamilyMember(validatedData);
      res.json(member);
    } catch (error) {
      console.error("Error creating family member:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid data provided" });
      }
      res.status(500).json({ message: "Failed to create family member" });
    }
  });

  app.put('/api/family-members/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Verify the family member belongs to the authenticated user
      const existingMember = await storage.getFamilyMember(req.params.id);
      if (!existingMember || existingMember.userId !== userId) {
        return res.status(404).json({ message: "Family member not found" });
      }

      // If relationship is being changed, validate membership limits
      if (req.body.relationship && req.body.relationship !== existingMember.relationship) {
        const user = await storage.getUser(userId);
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        const membershipLimits = getMembershipLimits(user.membershipLevel || 'Single');

        // Check if new relationship is allowed
        if (!membershipLimits.allowedRelationships.includes(req.body.relationship)) {
          return res.status(400).json({ 
            message: `Your ${user.membershipLevel} membership does not allow ${req.body.relationship} relationship` 
          });
        }

        // If changing to spouse, check if spouse already exists
        if (req.body.relationship === 'spouse') {
          const allMembers = await storage.getUserFamilyMembers(userId);
          const hasOtherSpouse = allMembers.some((m: any) => 
            m.id !== req.params.id && m.relationship === 'spouse'
          );
          if (hasOtherSpouse && membershipLimits.maxMembers === 1) {
            return res.status(400).json({ 
              message: "Couple membership allows only one spouse" 
            });
          }
        }
      }

      // Validate update payload - explicitly omit userId to prevent ownership transfer
      const updateSchema = insertFamilyMemberSchema.omit({ userId: true }).partial();
      const updateData = updateSchema.parse(req.body);
      
      const member = await storage.updateFamilyMember(req.params.id, updateData);
      res.json(member);
    } catch (error) {
      console.error("Error updating family member:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid data provided" });
      }
      res.status(500).json({ message: "Failed to update family member" });
    }
  });

  app.delete('/api/family-members/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Verify the family member belongs to the authenticated user
      const existingMember = await storage.getFamilyMember(req.params.id);
      if (!existingMember || existingMember.userId !== userId) {
        return res.status(404).json({ message: "Family member not found" });
      }

      await storage.deleteFamilyMember(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting family member:", error);
      res.status(500).json({ message: "Failed to delete family member" });
    }
  });

  // Company payment routes
  app.get('/api/company-payments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const payments = await storage.getUserCompanyPayments(userId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching company payments:", error);
      res.status(500).json({ message: "Failed to fetch company payments" });
    }
  });

  app.post('/api/company-payments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertCompanyPaymentSchema.parse({ ...req.body, userId });
      const payment = await storage.createCompanyPayment(validatedData);
      res.json(payment);
    } catch (error) {
      console.error("Error creating company payment:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid data provided" });
      }
      res.status(500).json({ message: "Failed to create company payment" });
    }
  });

  app.put('/api/company-payments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Verify the company payment belongs to the authenticated user
      const existingPayment = await storage.getCompanyPayment(req.params.id);
      if (!existingPayment || existingPayment.userId !== userId) {
        return res.status(404).json({ message: "Company payment not found" });
      }

      // Validate update payload - explicitly omit userId to prevent ownership transfer
      const updateSchema = insertCompanyPaymentSchema.omit({ userId: true }).partial();
      const updateData = updateSchema.parse(req.body);
      
      const payment = await storage.updateCompanyPayment(req.params.id, updateData);
      res.json(payment);
    } catch (error) {
      console.error("Error updating company payment:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid data provided" });
      }
      res.status(500).json({ message: "Failed to update company payment" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req) => {
    console.log('New WebSocket connection');

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'chat_message') {
          // Save message to database
          const chatMessage = await storage.createChatMessage({
            userId: message.userId,
            message: message.content,
            isFromSupport: false,
          });

          // Broadcast to all connected clients (for support agents)
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({
                type: 'new_message',
                message: chatMessage,
              }));
            }
          });

          // Simulate support response (in real app, this would be handled by support agents)
          setTimeout(async () => {
            const supportResponse = await storage.createChatMessage({
              userId: message.userId,
              message: "Thank you for your message. A support agent will assist you shortly.",
              isFromSupport: true,
              supportAgentName: "Support Team",
            });

            wss.clients.forEach((client) => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'new_message',
                  message: supportResponse,
                }));
              }
            });
          }, 2000);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  // Stripe payment routes
  app.post("/api/stripe/payment-intent", isAuthenticated, async (req: any, res) => {
    try {
      const { amount } = req.body;
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create or retrieve Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId && user.email) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
          metadata: { userId },
        });
        customerId = customer.id;
        await storage.updateUser(userId, { stripeCustomerId: customerId });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        customer: customerId,
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.get("/api/stripe/payment-methods", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user || !user.stripeCustomerId) {
        return res.json({ paymentMethods: [] });
      }

      const paymentMethods = await stripe.paymentMethods.list({
        customer: user.stripeCustomerId,
        type: 'card',
      });

      res.json({ paymentMethods: paymentMethods.data });
    } catch (error: any) {
      console.error("Error fetching payment methods:", error);
      res.status(500).json({ message: "Error fetching payment methods" });
    }
  });

  app.get("/api/stripe/payment-history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user || !user.stripeCustomerId) {
        return res.json({ payments: [] });
      }

      const charges = await stripe.charges.list({
        customer: user.stripeCustomerId,
        limit: 50,
      });

      res.json({ payments: charges.data });
    } catch (error: any) {
      console.error("Error fetching payment history:", error);
      res.status(500).json({ message: "Error fetching payment history" });
    }
  });

  app.get("/api/stripe/invoices", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user || !user.stripeCustomerId) {
        return res.json({ invoices: [] });
      }

      const invoices = await stripe.invoices.list({
        customer: user.stripeCustomerId,
        limit: 50,
      });

      res.json({ invoices: invoices.data });
    } catch (error: any) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Error fetching invoices" });
    }
  });

  app.post("/api/stripe/setup-intent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create or retrieve Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId && user.email) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
          metadata: { userId },
        });
        customerId = customer.id;
        await storage.updateUser(userId, { stripeCustomerId: customerId });
      }

      const setupIntent = await stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
      });

      res.json({ clientSecret: setupIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating setup intent:", error);
      res.status(500).json({ message: "Error creating setup intent" });
    }
  });

  app.delete("/api/stripe/payment-methods/:id", isAuthenticated, async (req: any, res) => {
    try {
      await stripe.paymentMethods.detach(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error removing payment method:", error);
      res.status(500).json({ message: "Error removing payment method" });
    }
  });

  return httpServer;
}
