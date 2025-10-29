# Southern Grace Photos - Photography Portfolio Website

## Overview

Southern Grace Photos is a professional photography portfolio website featuring a rustic, elegant design aesthetic. The application serves as a digital storefront for a photography business, showcasing work galleries, service packages, and providing contact/booking functionality. Built as a full-stack application with React frontend and Express backend, it emphasizes photography-first design with warm, organic visual language inspired by artisanal portfolio templates.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18+ with TypeScript for type safety
- Vite as the build tool and development server
- Client-side routing using Wouter (lightweight alternative to React Router)
- Component-based architecture with reusable UI components

**UI Component Strategy:**
- Shadcn/ui component library (Radix UI primitives with custom styling)
- Tailwind CSS for utility-first styling with custom design tokens
- "New York" style variant from Shadcn
- Custom typography system using Google Fonts (Playfair Display, Montserrat, Dancing Script)

**State Management:**
- TanStack Query (React Query) for server state management and data fetching
- React Hook Form with Zod for form validation
- Local component state with React hooks

**Design System:**
- Rustic elegance aesthetic with photography-first approach
- Custom color palette using HSL CSS variables
- Responsive design with mobile-first breakpoints
- Organic, non-rigid layouts emphasizing natural flow

### Backend Architecture

**Server Framework:**
- Express.js as the web server
- TypeScript for type-safe backend code
- ESM module system

**API Design:**
- RESTful API endpoints under `/api` prefix
- JSON-based request/response format
- Zod schema validation for incoming data
- Separation of concerns with routes and storage layers

**Key API Endpoints:**
- `POST /api/contacts` - Submit contact/booking forms
- `GET /api/contacts` - Retrieve contact submissions (admin)
- `GET /api/settings` - Fetch site settings (packages, scheduling status)
- `PUT /api/settings` - Update site settings (admin)

**Storage Layer:**
- Abstract `IStorage` interface for data persistence
- Database implementation (`DatabaseStorage`) using PostgreSQL via Drizzle ORM
- Persistent data storage across server restarts
- Default seeded settings for packages on first load

### Data Storage Solutions

**Current Implementation:**
- PostgreSQL database (Neon-backed) for persistent data storage
- Drizzle ORM for type-safe database queries
- Connection pooling via @neondatabase/serverless

**Database Schema (Drizzle ORM):**
- `sessions` table for Replit Auth session storage
- `users` table for authenticated users (email, name, profile image)
- `contact_submissions` table for customer inquiries
- `settings` table for site configuration (packages, scheduling toggle, business contact info)
  - Includes: businessEmail, businessPhone, businessAddress fields
  - Contact fields are validated (email format, phone format, address length)
  - Null values are normalized to empty strings for consistent display
- `gallery_images` table for portfolio images with categories and ordering
- `hero_images` table for homepage background images with active flag

**Migration Strategy:**
- Drizzle Kit configured for schema migrations
- `db:push` command synchronizes schema to database
- No manual SQL migrations required

**Object Storage:**
- Replit Object Storage (Google Cloud Storage-backed) for image uploads
- Public assets served from configured public directories
- Protected assets with ACL policies for admin-uploaded content
- ObjectStorageService handles presigned URLs and file management

### Authentication and Authorization

**Current Implementation:**
- Replit Auth (OpenID Connect) for secure authentication
- Support for Google, GitHub, X, Apple, and email/password login
- Session-based authentication with PostgreSQL session store
- `isAuthenticated` middleware protects admin API routes

**Protected Routes:**
- `GET /api/contacts` - View customer inquiries (admin only)
- `PUT /api/settings` - Update packages and scheduling (admin only)
- `POST/PATCH/DELETE /api/gallery-images/*` - Manage gallery (admin only)
- `POST/PATCH/DELETE /api/hero-images/*` - Manage hero images (admin only)
- `POST /api/objects/upload` - Get upload URLs (admin only)
- `GET /objects/*` - Download protected uploaded files (admin only)

**Public Routes:**
- `GET /api/settings` - View packages and availability
- `POST /api/contacts` - Submit contact form
- `GET /api/gallery-images` - View gallery images
- `GET /api/hero-images/active` - View active hero image

**Session Management:**
- 1-week session TTL with automatic refresh
- Secure HTTP-only cookies
- PostgreSQL-backed session storage for reliability

### External Dependencies

**Third-Party Services:**
- Neon Database (@neondatabase/serverless) - PostgreSQL hosting solution (active)
- Replit Object Storage - Google Cloud Storage for image uploads (active)
- Replit Auth - OpenID Connect authentication provider (active)
- Google Fonts - Typography assets (Playfair Display, Montserrat, Dancing Script)

**UI Libraries:**
- Radix UI - Accessible component primitives for dialogs, dropdowns, forms, navigation, tabs, etc.
- Uppy (@uppy/core, @uppy/react, @uppy/dashboard, @uppy/aws-s3) - File upload interface
- Embla Carousel - Image carousel functionality
- Lucide React - Icon library
- class-variance-authority - Type-safe variant styling
- Tailwind CSS & PostCSS - Styling infrastructure

**Authentication & Storage:**
- openid-client - OpenID Connect client for Replit Auth
- passport & passport-local - Authentication middleware
- @google-cloud/storage - Object storage client
- memoizee - Caching for auth configuration

**Form & Validation:**
- React Hook Form - Form state management
- Zod - Runtime type validation and schema definition
- @hookform/resolvers - Zod integration with React Hook Form

**Development Tools:**
- Replit-specific plugins for development banner, error overlay, and cartographer
- tsx - TypeScript execution for development
- esbuild - Production build bundling

### Key Features

**Public Features:**
- Hero section with full-screen photography
- Filterable image gallery with lightbox
- Photography package display with pricing
- Contact form with session type selection
- Responsive navigation with mobile menu

**Admin Features (Authentication Required):**
- Secure login via Replit Auth (Google, GitHub, email, etc.)
- Admin dashboard at `/admin` route (redirects here after successful login)
- Package management (add, edit, delete packages)
- Feature list editing per package
- Scheduling enable/disable toggle
- Business contact information management (email, phone, address)
- Gallery image management (upload, categorize, delete)
- Hero/background image management (upload, activate, delete)
- Settings and image data persistence via PostgreSQL
- Image upload via drag-and-drop or file picker
- Real-time image preview and management

**Design Elements:**
- Sticky navigation that transitions on scroll
- Smooth scroll behavior for section navigation
- Toast notifications for user feedback
- Fully responsive across mobile, tablet, desktop
- Accessibility-focused with ARIA labels and semantic HTML