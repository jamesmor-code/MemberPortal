# MemberPortal

## Overview

MemberPortal is a full-stack member management application built with React, Express, and PostgreSQL. The application provides a comprehensive platform for members to manage their personal information, upload documents, interact with support via real-time chat, view digital membership cards, and participate in a referral program with earnings tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### October 30, 2025
- **Account Settings Fixed Fields**: Updated Max Monthly Contribution and Member Responsibility to be fixed values based on membership level
  - Max Monthly Contribution now calculated automatically:
    - Basic/Single: $140.00
    - Couple: $280.00
    - Family: $420.00
    - 55+: $280.00
  - Added Member Responsibility field showing $500.00 for all memberships (first amount of medical expenses)
  - Both fields are read-only and cannot be edited
  - Display shows descriptive text: "Fixed rate based on [Membership Level] membership"
  - Centralized in `shared/membershipLimits.ts` module for consistency
- **Stripe Payment Integration**: Implemented comprehensive Stripe payment features
  - Payment History: View all past transactions with status, date, amount, and payment method details
  - Invoices: Access and download billing invoices as PDFs
  - Payment Methods: Manage saved credit/debit cards (view, add, remove)
  - Stripe Customer Management: Automatic customer creation and linking with member accounts
  - API endpoints: `/api/stripe/payment-history`, `/api/stripe/invoices`, `/api/stripe/payment-methods`, `/api/stripe/setup-intent`, `/api/stripe/payment-intent`
  - New Payments page with tabbed interface for different payment sections
- **Family Members Management**: Complete family member tracking system with membership-based conditional logic
  - Add family members with relationship (spouse, child, dependent), name, DOB, gender, contact info
  - Membership-based limits enforced in both UI and backend:
    - Single: $49.99/mo + $140 Crowd Share - No family members allowed
    - Couple: $49.99/member/mo + $280 Crowd Share - 1 spouse only
    - Family: $49.99/member/mo + $420 Crowd Share - Unlimited spouse + children
    - 55+: $49.99/member/mo + $280/member over 55 - Unlimited spouse + children
  - **Centralized membership limits**: `shared/membershipLimits.ts` module ensures consistency between frontend and backend
  - Frontend: Conditional relationship dropdown, disabled Add button when limit reached, membership info alert, auto-refetches user data on page load
  - Backend: Server-side validation in both POST and PUT endpoints prevents exceeding limits, duplicate spouses, and editing around restrictions
  - Edit and delete family members with ownership verification
  - Full CRUD API endpoints: GET/POST/PUT/DELETE `/api/family-members`
  - Storage interface methods for family member operations
  - New Family page with grid layout and dialog-based forms
- **Company Payments API**: Backend infrastructure for tracking payments from company to members
  - Database schema with payment amount, method (check/ACH/wire), dates, status
  - API endpoints: GET/POST/PUT `/api/company-payments`
  - Storage interface methods for company payment operations
- **Navigation Updates**: Added Payments and Family links to sidebar/bottom navigation
- **Database Schema Enhancements**:
  - `stripeCustomerId` field in users table for Stripe integration
  - `familyMembers` table with full contact information and relationships
  - `companyPayments` table with payment tracking and approval workflow

### October 13, 2025
- **Layout Fix**: Restructured Navigation component to use children prop pattern, ensuring dashboard content renders next to sidebar instead of below it
- **Mobile Navigation**: Added responsive bottom navigation bar for mobile devices, sidebar remains on desktop
- **Profile Edit Mode**: Updated Personal Information page with read-only display mode and edit functionality:
  - Fields display as read-only text by default
  - "Edit Information" button enables editing mode
  - Edit mode shows input fields with Save/Cancel buttons
  - Cancel discards changes, Save persists updates
- **Separate Address Fields**: Split single address field into organized components:
  - Street Address
  - City
  - State
  - ZIP Code
  - Country
  - Database schema updated with new columns (old address column removed)
- **Birthday Format**: 
  - View mode displays as "Month Day, Year" (e.g., "March 22, 1990")
  - Edit mode uses DD/MM/YYYY text input format for data entry
- **Account Section**: Added new Account tab with billing and contribution settings:
  - Membership Billing (billing cycle)
  - Share Request Amount (decimal amounts)
  - Max Contribution (maximum limit)
  - Invoice (invoice number/reference)
  - Edit mode with save/cancel functionality
- **Type Safety**: Fixed TypeScript type errors in useAuth hook to properly handle User type from API responses
- **Demo Data**: Populated database with comprehensive demo data for user 45794776 including:
  - Complete user profile with Premium membership
  - Sample documents (2 files)
  - Referral tracking (5 referrals with various statuses)
  - Chat message history (4 messages)
  - Total earnings of $100

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Replit OpenID Connect (OIDC) integration with Passport.js
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **Real-time Communication**: WebSocket implementation for chat functionality
- **File Handling**: Multer for file uploads with local storage

### Database Design
- **Database**: PostgreSQL with Drizzle ORM
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema**: Well-structured relational design with the following core entities:
  - **Users**: Profile information, membership details, and referral codes
  - **Documents**: File uploads with metadata and user association
  - **Digital Cards**: Membership and discount cards with JSON metadata
  - **Referrals**: Tracking system for referral earnings and status
  - **Chat Messages**: Real-time support chat history
  - **Sessions**: Secure session storage for authentication

### Authentication & Authorization
- **Provider**: Replit OIDC for seamless authentication
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Security**: HTTP-only cookies with secure flags and CSRF protection
- **Authorization**: Route-level authentication middleware with automatic redirects

### API Architecture
- **Pattern**: RESTful API design with structured error handling
- **File Uploads**: Multipart form data handling with file type validation
- **Real-time Features**: WebSocket integration for live chat updates
- **Error Handling**: Centralized error middleware with proper HTTP status codes

### Component Architecture
- **Design System**: Atomic design principles with reusable UI components
- **Layout**: Responsive navigation with mobile-first approach
- **Forms**: Consistent form handling with validation and error states
- **File Management**: Drag-and-drop file upload with progress tracking
- **Digital Cards**: Canvas-based card generation for downloads

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit OIDC service for user authentication
- **UI Components**: Radix UI primitives for accessible component foundation
- **Styling**: Tailwind CSS for utility-first styling approach

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **Type Safety**: TypeScript with strict configuration
- **Code Quality**: ESLint integration through Vite
- **Development Environment**: Replit-specific plugins for enhanced development experience

### Runtime Dependencies
- **ORM**: Drizzle for type-safe database operations
- **Validation**: Zod for runtime type validation and schema definition
- **WebSockets**: Native WebSocket implementation for real-time features
- **File Processing**: Multer for handling multipart file uploads
- **Session Management**: Express-session with PostgreSQL store