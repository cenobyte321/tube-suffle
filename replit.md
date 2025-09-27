# YouTube Video Queue Player

## Overview

A full-stack YouTube video player application that allows users to input YouTube channel URLs, fetch all videos from that channel, and play them in a shuffled queue with autoplay functionality. The application provides an embedded YouTube player interface with queue management and video navigation controls.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Component Structure**: Modular component architecture with separate components for channel input, video player, and video queue

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Request Logging**: Custom middleware for API request/response logging

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Two main entities - channels and videos with foreign key relationships
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Development Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Current State**: No authentication system implemented
- **Session Management**: Basic session setup with connect-pg-simple (PostgreSQL session store)

### Video Player Integration
- **YouTube API**: YouTube Data API v3 for fetching channel information and video metadata
- **Player**: YouTube Iframe API for embedded video playback
- **Features**: Autoplay, queue navigation, shuffle functionality, and player state management

## External Dependencies

### Third-Party Services
- **YouTube Data API v3**: Required for fetching channel information and video lists
- **Neon Database**: Serverless PostgreSQL hosting (@neondatabase/serverless)

### Key Libraries and Frameworks
- **Frontend**: React, TanStack Query, Radix UI, Tailwind CSS, Wouter
- **Backend**: Express.js, Drizzle ORM, Zod for validation
- **Development**: Vite, TypeScript, ESBuild for production builds
- **UI Components**: Complete shadcn/ui component library for consistent design

### Database and ORM
- **Drizzle ORM**: Type-safe SQL query builder and ORM
- **PostgreSQL**: Primary database with UUID primary keys and timestamps
- **Connection**: Neon serverless driver for database connectivity

### Configuration Requirements
- **Environment Variables**: YouTube API key required for video fetching
- **Database**: PostgreSQL connection string required for data persistence
- **Build System**: Vite configuration with custom aliases and development plugins