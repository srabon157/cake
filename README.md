# Crave & Bake — Luxury 3D Cake E-Commerce Platform

**Tagline:** Made with Love, Baked with Happiness.  
**Location:** Dhanmondi, Jhigatola, Dhaka, Bangladesh (Dhaka-only delivery)  
**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Node.js, Express.js, MongoDB Atlas, Mongoose, Cloudinary, JWT, bcrypt, Server-Sent Events (SSE).

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your real credentials:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (long random secret string)
   - `ADMIN_EMAIL` (e.g. `bushraaktar0011@gmail.com`)
   - `ADMIN_PASSWORD` (strong production password)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `CLIENT_URL=http://localhost:5173`

3. **Seed initial admin, categories, Dhaka delivery areas, and starter cakes:**
   ```bash
   npm run seed
   ```

4. **Run frontend & backend together:**
   ```bash
   npm run dev:all
   ```
   Or separately:
   - Backend API: `npm run server` (http://localhost:5000)
   - Frontend Vite: `npm run dev` (http://localhost:5173)

5. **Build & Test:**
   ```bash
   npm run build
   npm test
   ```

---

## Production Deployment

### Backend (Render)
- **Build Command:** `npm install`
- **Start Command:** `npm run server`
- **Environment Variables:** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- **Health Check:** `/api/health`

### Frontend (Vercel)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://your-render-backend.onrender.com`
