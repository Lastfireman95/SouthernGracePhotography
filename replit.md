# Southern Grace Photography - Photography Portfolio Website

## Overview

Southern Grace Photography is a professional photography portfolio website featuring a rustic, elegant design aesthetic. The application serves as a digital storefront for a photography business, showcasing work galleries, service packages, and providing contact/booking functionality. Built as a full-stack application with React frontend and Express backend, it emphasizes photography-first design with warm, organic visual language inspired by artisanal portfolio templates.

## Recent Updates (October 30, 2025)

- **Multi-Image Gallery Upload**: Enhanced gallery uploader to support batch uploads of up to 10 images at once. Admins can now select multiple files, add individual descriptions and categories for each, and save all images in a single operation. Each image shown in preview card with thumbnail, customizable metadata, and remove option. Backend batch endpoint creates all images atomically with proper ACL policies.
- **Upload Modal Fix**: Fixed file upload button issue where clicking "Browse Files to Upload" didn't open file picker. Added required Uppy CSS imports (@uppy/core/css/style.css and @uppy/dashboard/css/style.css) to main.tsx. Upload modal now displays properly with drag-and-drop area and file selection interface for both Gallery and Hero image managers.

## Previous Updates (October 29, 2025)

- **Editable Page Content**: Added complete control over homepage text content through admin panel. New "Page Content" section allows editing hero tagline, welcome section text, and contact section description. All fields support multiline text and persist in database. Default values provided for fresh installations.
- **Dynamic Package Selection**: Contact form now uses dynamic package selection instead of predefined session types. Package dropdown automatically populates from admin-configured packages, displaying name and price. Contact submissions store selected package name for admin review.
- **Booking Inquiries Enhancement**: Updated booking inquiries display to show selected package name instead of session type. Admin panel Bookings tab now displays which specific package the customer is interested in.
- **Email Notifications**: Integrated nodemailer to send email notifications to business email when customers submit booking requests. Emails include all customer details (name, email, phone, selected package, preferred date, message) in both HTML and plain text formats. Requires GMAIL_USER and GMAIL_APP_PASSWORD environment variables to be configured with valid Gmail credentials.
- **Social Media Links**: Added editable social media links (Facebook, Instagram, Twitter/X, Pinterest) in admin panel. Links display as icon buttons in footer and conditionally render - only showing icons for configured links. All fields support full URL validation.
- **Business Hours Management**: Added editable business hours field in admin panel with multiline textarea support. Hours display on home page contact section and can be completely cleared if desired. All contact fields (email, phone, address, hours) now conditionally render - hiding when null or empty.
- **Hero Image Positioning**: Added visual drag-and-drop editor for positioning and sizing hero background images. Admins can now drag to reposition images and use a slider to adjust zoom level (50%-200%). Real-time preview shows exactly how the hero section will appear to visitors.
- **Public Image Access Fix**: Fixed issue where hero and gallery images weren't displaying for public visitors. Removed authentication requirement from object storage endpoints and added utility endpoint to set ACL policies to public visibility for existing images. All hero and gallery images are now publicly accessible.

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
- `sessions` table for session storage (shared by both auth methods)
- `users` table for Replit Auth users (email, firstName, lastName, profileImageUrl)
- `admin_users` table for local username/password admin accounts (username, passwordHash)
- `contact_submissions` table for customer inquiries (includes selectedPackage field)
- `settings` table for site configuration (packages, scheduling toggle, page content, business contact info, social media links)
  - Page content fields: heroText, welcomeText, contactText
  - Contact fields: businessEmail, businessPhone, businessAddress, businessHours
  - Social media fields: facebookUrl, instagramUrl, twitterUrl, pinterestUrl
  - All text fields are validated (length limits, format requirements)
  - Contact fields are validated (email format, phone format, address/hours length)
  - Social media URLs are validated as proper URLs
  - Null or empty values cause fields to hide from public display (conditional rendering)
  - Default values provided for heroText, welcomeText, and contactText on first installation
- `gallery_images` table for portfolio images with categories and ordering
- `hero_images` table for homepage background images with active flag and background positioning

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

**Dual Authentication System:**
The application supports two independent authentication methods:

1. **Replit Auth (OIDC)** - For site owner access:
   - Supports Google, GitHub, X (Twitter), Apple, and Replit email/password
   - OpenID Connect protocol with token refresh capability
   - Stores user profiles in `users` table
   - Login via `/api/login`, callback at `/api/callback`, logout at `/api/logout`

2. **Local Username/Password** - For delegated admin access:
   - Designed for team members, contractors, or other trusted users
   - Credentials stored in `admin_users` table with bcrypt-hashed passwords
   - Login via `POST /api/admin/login`, logout via `POST /api/admin/logout`
   - Managed via Admin Users tab in admin panel

**Authentication Middleware:**
- `isAuthenticated` middleware supports both auth methods
- Checks for either Replit Auth session (with token refresh) or local admin session
- Protects all admin API routes and admin panel pages
- Unauthenticated requests to `/admin` redirect to `/admin/login`

**Protected Routes (Both Auth Methods):**
- `GET /api/contacts` - View customer inquiries
- `PUT /api/settings` - Update packages and scheduling
- `POST/PATCH/DELETE /api/gallery-images/*` - Manage gallery
- `POST/PATCH/DELETE /api/hero-images/*` - Manage hero images
- `POST /api/objects/upload` - Get upload URLs
- `GET /objects/*` - Download protected uploaded files
- `GET/POST/DELETE /api/admin/users/*` - Manage admin user accounts

**Public Routes:**
- `GET /api/settings` - View packages and availability
- `POST /api/contacts` - Submit contact form
- `GET /api/gallery-images` - View gallery images
- `GET /api/hero-images/active` - View active hero image

**Session Management:**
- 1-week session TTL (applies to both auth methods)
- Secure HTTP-only cookies
- PostgreSQL-backed session storage (shared by both auth methods)
- Automatic token refresh for Replit Auth users only

### External Dependencies

**Third-Party Services:**
- Neon Database (@neondatabase/serverless) - PostgreSQL hosting solution (active)
- Replit Object Storage - Google Cloud Storage for image uploads (active)
- Replit Auth - OpenID Connect authentication provider (active)
- Gmail SMTP - Email notifications for booking requests via nodemailer (requires GMAIL_USER and GMAIL_APP_PASSWORD secrets)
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
- passport & passport-local - Authentication middleware (supports both OIDC and local strategies)
- bcryptjs - Secure password hashing for local admin users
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
- Hero section with full-screen photography and editable tagline
- Filterable image gallery with lightbox
- Welcome section with editable introductory text
- Photography package display with pricing
- Contact form with dynamic package selection
- Responsive navigation with mobile menu

**Admin Features (Authentication Required):**
- **Dual login options** at `/admin/login`:
  - Replit Auth for owner (Google, GitHub, X, Apple, or Replit account)
  - Username/password for delegated admin users
- Admin dashboard at `/admin` route (redirects to `/admin/login` if not authenticated)
- Package management (add, edit, delete packages)
- Feature list editing per package
- Scheduling enable/disable toggle
- **Page content editing** - Edit hero tagline, welcome section text, and contact section description with live preview on homepage
- **Booking inquiries viewing** - View all customer booking requests with details (name, email, phone, selected package, preferred date, message, submission timestamp)
- Business contact information management (email, phone, address, hours)
- Social media links management (Facebook, Instagram, Twitter/X, Pinterest)
- Gallery image management (upload, categorize, delete, reorder)
- Hero/background image management (upload, activate, delete, adjust position)
- **Admin user management** (create, view, delete username/password accounts)
- Settings and image data persistence via PostgreSQL
- Image upload via drag-and-drop or file picker
- Real-time image preview and management

**Email Notifications:**
- Automatic email notifications sent to business email when customers submit booking requests
- Uses Gmail SMTP via nodemailer
- Requires environment variables: GMAIL_USER (Gmail address), GMAIL_APP_PASSWORD (16-char app password)
- Email includes customer name, email, phone, session type, preferred date, and message
- Graceful degradation: contact submission succeeds even if email fails

**Design Elements:**
- Sticky navigation that transitions on scroll
- Smooth scroll behavior for section navigation
- Toast notifications for user feedback
- Fully responsive across mobile, tablet, desktop
- Accessibility-focused with ARIA labels and semantic HTML