# 🚀 RankedTech Game Top Up - Production Deployment Guide

A guide to deploying **RankedTech** to Vercel (Frontend), Railway / Docker / VPS (Backend), and PostgreSQL (Database with Prisma ORM).

---

## 🗄️ 1. Database Setup (PostgreSQL + Prisma)

### Prerequisites:
- PostgreSQL database (Supabase, Neon, Railway, Aven, or self-hosted PostgreSQL).

### Environment Configuration:
Set your connection string in `.env`:
```env
DATABASE_URL="postgresql://postgres:password@your-db-host.com:5432/rankedtech_db?schema=public"
```

### Apply Schema & Seed Initial Data:
```bash
# Generate Prisma Client
npx prisma generate

# Push Schema to PostgreSQL Database
npx prisma db push
```

---

## ⚙️ 2. Backend Deployment (Railway / Docker / VPS)

### Deployment on Railway.app:
1. Connect your GitHub repository to Railway.
2. Add Environment Variables in Railway settings:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `MIDTRANS_SERVER_KEY` & `MIDTRANS_CLIENT_KEY`
   - `TRIPAY_API_KEY` & `TRIPAY_PRIVATE_KEY` & `TRIPAY_MERCHANT_CODE`
   - `DIGIFLAZZ_USERNAME` & `DIGIFLAZZ_API_KEY`
   - `FONNTE_TOKEN`
3. Set Start Command:
   ```bash
   npm run build && npm start
   ```

### Dockerfile (for VPS / Docker Container):
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 🌐 3. Frontend Deployment (Vercel)

### Option A: Deploy Fullstack Express SPA on Vercel
1. Import repository on Vercel.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Set Environment Variables (`VITE_` prefix for client variables if needed).

---

## 💳 4. Payment Gateway & Webhook Setup

### Midtrans Webhook Callback URL:
Set Notification URL in Midtrans Dashboard:
`https://your-backend-domain.com/api/webhooks/midtrans`

### TriPay Webhook Callback URL:
Set Callback URL in TriPay Merchant Dashboard:
`https://your-backend-domain.com/api/webhooks/tripay`

---

## 📱 5. Supplier API (Digiflazz / VIP-Reseller) Setup

1. Whitelist your Backend Server IP address in Digiflazz / VIP-Reseller API settings.
2. Set Webhook Secret Key in Admin Dashboard settings.

---

## 🛡️ Admin Account Credentials (Default Seed)

- **Email**: `admin@rankedtech.id`
- **Password**: `admin123`
- **Dashboard URL**: `/admin`
