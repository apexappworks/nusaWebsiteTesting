# 🔧 PayPal Authentication - Quick Fix

## The Problem
```
❌ Failed to create PayPal checkout: Failed to authenticate with PayPal
```

## The Solution (2 Minutes)

### Option A: Automated Setup ⚡

```powershell
.\setup-paypal-sandbox.ps1
```

Then restart your dev server:
```powershell
npm run dev
```

### Option B: Manual Setup 

1. **Get Credentials** (1 min)
   - Go to: https://developer.paypal.com/dashboard/
   - Login → Apps & Credentials → Sandbox tab
   - Copy your **Client ID** and **Secret** from any app

2. **Update `.env.local`** (30 seconds)
   ```bash
   PAYPAL_CLIENT_ID=your_actual_client_id_here
   PAYPAL_CLIENT_SECRET=your_actual_secret_here
   NEXT_PUBLIC_PAYPAL_MODE=sandbox
   ```

3. **Restart Server** (30 seconds)
   ```powershell
   # Press Ctrl+C to stop
   npm run dev
   ```

## ✅ Expected Result

**Before:**
- ❌ Error popup
- ❌ No PayPal window

**After:**
- ✅ PayPal popup opens
- ✅ "SANDBOX MODE" indicator visible
- ✅ Can login with test account
- ✅ Payment completes successfully

## 🧪 Test It

1. Click "Book Now" on any bike
2. PayPal window should open (no error)
3. Login with sandbox account from: https://developer.paypal.com/dashboard/accounts
4. Complete payment
5. Booking created ✓

## 📚 Need More Help?

See `PAYPAL_SANDBOX_SETUP.md` for detailed troubleshooting.
