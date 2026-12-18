# NEXORA — IT & TECH STORE

**A Modern E-Commerce Platform with AI Shopping Assistant**

NEXORA is a technology-focused e-commerce web application designed to provide a convenient and user-friendly online shopping experience. Customers can explore technology products, manage their shopping carts, place orders, and receive personalized product recommendations through an integrated AI Shopping Assistant.

🌐 **Live Website:** https://nexora-it-tech-store.vercel.app/

📦 **GitHub Repository:** https://github.com/IrfanMaulana25/NEXORA-IT-TECH-STORE

---

## Overview

NEXORA is a full-stack e-commerce application with separate interfaces for customers and administrators.

The platform combines product management, shopping transactions, order processing, inventory management, sales reporting, and AI-powered product recommendations in one integrated system.

## Features

### Customer Features
- Browse and search technology products.
- View product details, specifications, prices, and stock availability.
- Filter and sort products.
- Add and manage items in the shopping cart.
- Place orders through the checkout process.
- Simulated payment processing.
- View order history and payment status.
- Cancel unpaid orders.
- Get product recommendations through the AI Shopping Assistant.

### Administrator Features
- Dashboard overview with store statistics.
- Manage products and product categories.
- Manage product stock and availability.
- View and monitor customer orders.
- Monitor payment and order statuses.
- View sales reports and revenue summaries.
- Analyze product costs and gross profit.

### AI Shopping Assistant
- Provides product recommendations based on customer needs.
- Uses the available product catalog as its recommendation source.
- Helps customers compare products and find suitable options.
- Integrated through a Supabase Edge Function and Gemini API.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend & Database | Supabase |
| Authentication | Supabase Auth |
| Database | PostgreSQL |
| Server-side AI Integration | Supabase Edge Functions |
| AI Model | Google Gemini API |
| Deployment | Vercel |

## Application Structure

NEXORA consists of two main application areas:

- **Customer Interface:** Product discovery, shopping cart, checkout, orders, and AI assistance.
- **Administrator Interface:** Dashboard, product and category management, order management, and sales reports.

## Business Logic

- Shopping cart data is stored in the database.
- Checkout creates an order with a pending payment status.
- Payments are simulated for application testing.
- Product stock is reduced after successful payment.
- Customers can cancel orders that have not been paid.
- Order records are retained for transaction history.

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/IrfanMaulana25/NEXORA-IT-TECH-STORE.git
```

### 2. Open the Project Directory

```bash
cd NEXORA-IT-TECH-STORE
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Configure the Gemini API key separately in Supabase Edge Function Secrets using the name:

```env
GEMINI_API_KEY=your_gemini_api_key
```

**Important:** Do not commit `.env` files or expose secret API keys in the frontend or public repository.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Build for Production

```bash
npm run build
```

## Deployment

The frontend application is deployed using Vercel, while Supabase provides the backend services, database, authentication, and AI integration.

**Production URL:** https://nexora-it-tech-store.vercel.app/

---

## Project Information

**Project Name:** NEXORA — IT & TECH STORE  
**Project Type:** Full-Stack E-Commerce Web Application  
**Development:** Individual Project

---

*Developed as a Web Programming Project.*
