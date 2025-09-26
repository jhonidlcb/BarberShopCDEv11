# Barbershop Management System

## Overview
This is a full-stack React + Express application for managing a barbershop business. It includes appointment booking, customer management, staff administration, and multi-language/multi-currency support.

## Recent Changes (September 26, 2025)
- Successfully imported GitHub project into Replit environment
- Configured all dependencies and environment variables
- Set up PostgreSQL database with existing schema
- Configured Vite for Replit proxy environment (0.0.0.0:5000)
- Created JWT_SECRET for authentication
- Set up development workflow on port 5000
- Configured deployment settings for autoscale target

## Project Architecture
- **Frontend**: React 18 with TypeScript, Vite build system, Tailwind CSS + Radix UI components
- **Backend**: Node.js Express server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Email**: Nodemailer integration
- **File Uploads**: Multer for image handling

## Tech Stack
- React 18 with TypeScript
- Express.js backend
- PostgreSQL database with Drizzle ORM
- Tailwind CSS + Radix UI components
- Vite for frontend bundling
- JWT authentication
- Multi-language support (ES, PT, EN)
- Multi-currency support (USD, others)

## Database Schema
The application includes tables for:
- Admin users and sessions
- Customer appointments
- Services and pricing
- Staff/employee management
- Blog posts (multi-language)
- Reviews and gallery
- Site configuration
- Currency settings

## Development Workflow
- **Start**: `npm run dev` (runs on port 5000)
- **Build**: `npm run build`
- **Database**: `npm run db:push` for schema updates
- **Type Check**: `npm run check`

## Deployment
- Target: Autoscale (stateless web application)
- Build: `npm run build`
- Run: `npm start`
- Port: 5000 (required for Replit)

## Environment Configuration
- DATABASE_URL: ✅ Configured (PostgreSQL)
- JWT_SECRET: ✅ Configured (generated)
- GMAIL_USER: Optional (for email features)
- NODE_ENV: Set to 'development' or 'production'

## Current Status
✅ Fully functional and running
✅ All API endpoints working
✅ Database connected and populated
✅ Frontend properly configured for Replit environment
✅ Development server running on port 5000
✅ Deployment configuration complete