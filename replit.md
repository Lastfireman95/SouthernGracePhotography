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
- In-memory implementation (`MemStorage`) currently active
- Designed for easy migration to database implementation
- Default seeded data for packages and settings

### Data Storage Solutions

**Current Implementation:**
- In-memory storage using JavaScript Maps
- Data does not persist across server restarts
- Suitable for development and demonstration

**Database Schema (Drizzle ORM):**
- Schema defined for PostgreSQL using Drizzle ORM
- Two main tables: `contact_submissions` and `settings`
- Contact submissions track inquiries with name, email, phone, session type, preferred date, and message
- Settings store JSON-based package configurations and scheduling toggle
- Database configuration ready but not actively connected (DATABASE_URL environment variable required)

**Migration Strategy:**
- Drizzle Kit configured for schema migrations
- Migration files output to `./migrations` directory
- `db:push` script available for schema synchronization

### Authentication and Authorization

**Current State:**
- No authentication implemented
- Admin panel accessible without login
- All API endpoints are public

**Design Considerations:**
- Storage interface supports future auth integration
- Contact submissions and settings updates should be protected
- Session-based auth infrastructure present (connect-pg-simple for session storage)

### External Dependencies

**Third-Party Services:**
- Neon Database (@neondatabase/serverless) - PostgreSQL hosting solution configured but not connected
- Google Fonts - Typography assets (Playfair Display, Montserrat, Dancing Script)

**UI Libraries:**
- Radix UI - Accessible component primitives for dialogs, dropdowns, forms, navigation, etc.
- Embla Carousel - Image carousel functionality
- Lucide React - Icon library
- class-variance-authority - Type-safe variant styling
- Tailwind CSS & PostCSS - Styling infrastructure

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

**Admin Features:**
- Package management (add, edit, delete packages)
- Feature list editing per package
- Scheduling enable/disable toggle
- Settings persistence via API

**Design Elements:**
- Sticky navigation that transitions on scroll
- Smooth scroll behavior for section navigation
- Toast notifications for user feedback
- Fully responsive across mobile, tablet, desktop
- Accessibility-focused with ARIA labels and semantic HTML