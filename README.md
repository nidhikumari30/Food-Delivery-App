# FoodHub – Food Delivery App (MERN)

A full-stack food delivery app with auth, shops, cart, Razorpay payments, and live order tracking.

## Features

- **Auth**: Sign up / Sign in, Google OAuth, Password reset with Email OTP
- **Shops & menu**: Owner can create shops and add food items (images via Cloudinary)
- **User flow**: Browse restaurants, add to cart, checkout with Razorpay
- **Orders**: Order history, status, and live map tracking (Socket.io + Google Maps)

## Setup

### Backend

```bash
cd Backend
npm install
cp .env.example .env
# Edit .env with your keys (see below)
npm start
```

### Frontend

```bash
cd frontend
npm install
# Create .env with VITE_GOOGLE_CLIENT_ID (and optionally VITE_GOOGLE_MAPS_API_KEY)
npm run dev
```

### Environment variables

**Backend (`.env` in `Backend/`):**

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret for JWT (min 32 chars) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `RAZORPAY_KEY_ID` | Razorpay Key ID (test keys OK) |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `EMAIL_USER` | Gmail address for OTP |
| `EMAIL_PASS` | Gmail app password (2FA) |

**Frontend (`.env` in `frontend/`):**

| Variable | Description |
|----------|-------------|
| `VITE_GOOGLE_CLIENT_ID` | Same as backend – for Google sign-in button |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional – for live order map |

## Default ports

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`
- Socket.io: same server as backend (5000)

## Quick test

1. Sign up as **user** or **owner**.
2. As **owner**: create a shop, add items (image optional if Cloudinary not set).
3. As **user**: go to Restaurants → pick a shop → add items to cart → Cart → Pay with Razorpay (test mode).
4. My Orders → tap an order → Track (map appears if `VITE_GOOGLE_MAPS_API_KEY` is set).

If Razorpay keys are missing, checkout still creates an order and clears the cart (no payment popup). If Cloudinary is missing, shop/item creation works without images.
