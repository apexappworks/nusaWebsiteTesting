# PayPal Sandbox Setup Guide

## Problem
You're seeing the error: **"Failed to create PayPal checkout: Failed to authenticate with PayPal"**

This occurs because PayPal credentials are not configured in your environment variables.

## Solution

### Quick Setup (Automated)

Run the setup script:

```powershell
.\setup-paypal-sandbox.ps1
```

This script will:
1. Create `.env.local` if it doesn't exist
2. Prompt you for PayPal sandbox credentials
3. Configure your environment automatically
4. Provide testing instructions

### Manual Setup

#### Step 1: Get PayPal Sandbox Credentials

1. Go to [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/)
2. Log in with your PayPal account (or create one)
3. Click **"Apps & Credentials"**
4. Make sure you're on the **"Sandbox"** tab
5. Under **"REST API apps"**:
   - Click **"Create App"** OR
   - Use the existing **"Default Application"**
6. Copy your **Client ID** and **Secret**

#### Step 2: Configure Environment Variables

Edit your `.env.local` file and add:

```bash
# PayPal Sandbox Credentials
PAYPAL_CLIENT_ID=your_actual_sandbox_client_id_here
PAYPAL_CLIENT_SECRET=your_actual_sandbox_secret_here

# Ensure sandbox mode is enabled
NEXT_PUBLIC_PAYPAL_MODE=sandbox
```

**Important:** 
- These are SANDBOX credentials (safe for testing)
- Never commit `.env.local` to Git
- No real money will be charged in sandbox mode

#### Step 3: Restart Development Server

```powershell
# Stop current server (Ctrl+C)
npm run dev
```

The environment variables are loaded at startup, so a restart is required.

## Testing the PayPal Integration

### Get Sandbox Test Accounts

1. Go to [Sandbox Accounts](https://developer.paypal.com/dashboard/accounts)
2. You'll see auto-generated test accounts:
   - **Personal** (Buyer account) - for making payments
   - **Business** (Seller account) - for receiving payments
3. Click the **"..."** menu next to an account to view credentials

### Test Checkout Flow

1. Open your application: `http://localhost:3000`
2. Browse to any bike listing
3. Fill in booking details (dates, location)
4. Click **"Book Now"**
5. PayPal checkout popup should appear (no error)
6. Log in with a **sandbox Personal account**
7. Complete the payment
8. Verify booking is created

### Sandbox Test Account Example

```
Email: sb-xxxxx47xxxxx@personal.example.com
Password: (shown in dashboard - click "..." → View/Edit)
```

## Verification Checklist

✅ PayPal Developer account created  
✅ Sandbox app created/configured  
✅ Client ID copied  
✅ Client Secret copied  
✅ `.env.local` updated with credentials  
✅ Development server restarted  
✅ Sandbox test account credentials obtained  
✅ PayPal checkout popup opens without errors  

## Expected Behavior

### Before Fix
❌ Error: "Failed to create PayPal checkout: Failed to authenticate with PayPal"  
❌ Red error banner appears  
❌ No PayPal popup window  

### After Fix
✅ PayPal checkout popup opens in new window  
✅ Shows "SANDBOX MODE" indicator  
✅ Allows login with test account  
✅ Payment can be completed  
✅ Booking is created successfully  

## Troubleshooting

### Error: "Failed to authenticate with PayPal"

**Causes:**
- Missing `PAYPAL_CLIENT_ID` or `PAYPAL_CLIENT_SECRET`
- Incorrect credentials (copy/paste error)
- Using production credentials instead of sandbox
- Server not restarted after changing `.env.local`

**Solutions:**
1. Double-check credentials in PayPal Developer Dashboard
2. Verify `.env.local` has both variables set
3. Ensure `NEXT_PUBLIC_PAYPAL_MODE=sandbox`
4. Restart development server
5. Check server console logs for detailed error messages

### Error: "Invalid client credentials"

**Causes:**
- Wrong Client ID or Secret
- Mixing sandbox and production credentials

**Solutions:**
1. Re-copy credentials from PayPal Dashboard
2. Verify you're on the **Sandbox** tab (not Live)
3. Make sure there are no extra spaces in `.env.local`

### PayPal popup blocked by browser

**Solution:**
- Allow popups for `localhost:3000`
- Check browser popup blocker settings

### Payment not completing

**Causes:**
- Using wrong sandbox account type
- Insufficient funds in test account

**Solutions:**
1. Use a **Personal** account for buyer
2. Reset test account balance in PayPal Dashboard
3. Create a new test account if needed

## Console Logs to Check

When testing, check the browser console and server logs:

```
[PayPal] Creating checkout order: { amount: 22, currency: 'EUR', ... }
[PayPal] Config check: { hasClientId: true, ... }
[PayPal] Order created successfully: 5TG12345ABCDE
```

If you see:
```
[PayPal] MISSING CREDENTIALS - clientId: EMPTY ...
```

This means `.env.local` is not loaded or variables are not set.

## Security Notes

### Sandbox (Development)
✅ Safe to store in `.env.local`  
✅ No real money involved  
✅ Credentials can be regenerated  

### Production (Live)
❌ **NEVER** store in `.env.local`  
✅ Use Google Cloud Secret Manager  
✅ Inject via Firebase Functions  
✅ Rotate credentials regularly  

## Next Steps

After successful sandbox testing:

1. Keep sandbox mode for development
2. For production deployment:
   - Get live PayPal credentials
   - Configure Google Cloud Secret Manager
   - Update Firebase Functions
   - Set `NEXT_PUBLIC_PAYPAL_MODE=live`

## Support Resources

- [PayPal Developer Documentation](https://developer.paypal.com/docs/api/overview/)
- [REST API Reference](https://developer.paypal.com/docs/api/orders/v2/)
- [Sandbox Testing Guide](https://developer.paypal.com/docs/api-basics/sandbox/)

---

**Last Updated:** December 2025  
**Verified:** Sandbox checkout flow working ✅
