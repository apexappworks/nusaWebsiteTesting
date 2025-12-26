# 🚀 Production Setup Instructions - READY TO DEPLOY

## ✅ PayPal Credentials Received

Your PayPal Live credentials have been configured:
- **Client ID:** Afs03R-aP...G2wJu ✅
- **Secret:** EDcS2ezY...vk1w ✅
- **App Name:** nusa website
- **Primary Email:** nusarideweb@outlook.es
- **Features Enabled:** ✅ Payouts, Subscriptions, Payment links, Save payment methods

---

## 📋 What You Need to Do Now

### Step 1: Update Your .env.local File

**Option A: Quick Update (Recommended)**

Open your `.env.local` file and update these lines:

```bash
# Change this line
NEXT_PUBLIC_PAYPAL_MODE=sandbox

# To this:
NEXT_PUBLIC_PAYPAL_MODE=live

# Replace your sandbox credentials with live credentials
PAYPAL_CLIENT_ID=Afs03R-aP9tPCaCkNKdgVV4Es6gzv0J9bMxoG3i29eGOmS0HTOAXTuv9XWWgZqlMPskVpEzRyQ_G2wJu
PAYPAL_CLIENT_SECRET=EDcS2ezY5tbk8AERmq5N7okjDLs1Ku6JPVBJVNvoApfgvSLpPKhl-3Mb8GLiMha3RDBaqkWuFzClvk1w

# Add or update production domain (replace with your actual domain)
NEXT_PUBLIC_BASE_URL=https://your-production-domain.com
```

**Option B: Use the Ready File**

I've created `.env.production.ready` with your credentials. 

You can either:
1. Copy its contents to `.env.local` (merge with existing Firebase config)
2. Or manually update the 3 PayPal variables above in your current `.env.local`

---

### Step 2: Provide Your Production Domain

**I need to know your production domain:**

```
What is your production website URL?
Example: https://nusaride.com
Or: https://www.nusaride.com

Your domain: _________________________________
```

---

### Step 3: Verify PayPal Business Account

**Check your PayPal business account setup:**

1. **Multi-Currency Enabled?**
   - Go to: https://business.paypal.com
   - Navigate to: Wallet → Currencies
   - Ensure **EUR** is added
   - If not, click "Add Currency" and add EUR

2. **EUR Balance or Auto-Conversion?**
   - **Option A (Recommended):** Add EUR balance to your account
   - **Option B:** Enable auto-conversion (PayPal charges 3-4% fee)

3. **Confirm Payouts Feature**
   - From your screenshot, "Payouts" is ✅ enabled
   - This is correct - no action needed

---

## 🧪 Step 4: Test Locally First (IMPORTANT!)

**Before deploying, test with production credentials locally:**

```powershell
# Make sure you've updated .env.local with live credentials
# Stop current dev server (Ctrl+C)

# Build for production
npm run build

# Run production build locally
npm run start
```

**Then test:**
1. Go to http://localhost:3000
2. **No "SANDBOX MODE" badges should be visible** ✅
3. Make a **small real booking** (€10-20)
4. Complete **real PayPal payment** with your personal account
5. Verify booking is confirmed
6. Check provider dashboard shows earnings

**⚠️ WARNING: This will charge real money!**
- Use small amount for testing
- Use your own PayPal account
- You can refund it later if needed

---

## 🌐 Step 5: Deploy to Production

### For Vercel Deployment:

```powershell
# Install Vercel CLI if not already installed
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

**Set Environment Variables in Vercel Dashboard:**
1. Go to: https://vercel.com/dashboard
2. Select your project
3. Go to: Settings → Environment Variables
4. Add these variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_PAYPAL_MODE` | `live` | Production |
| `PAYPAL_CLIENT_ID` | `Afs03R-aP9tPCaCkNKdgVV4Es6gzv0J9bMxoG3i29eGOmS0HTOAXTuv9XWWgZqlMPskVpEzRyQ_G2wJu` | Production |
| `PAYPAL_CLIENT_SECRET` | `EDcS2ezY5tbk8AERmq5N7okjDLs1Ku6JPVBJVNvoApfgvSLpPKhl-3Mb8GLiMha3RDBaqkWuFzClvk1w` | Production (Mark as Secret) |
| `NEXT_PUBLIC_BASE_URL` | `https://your-domain.com` | Production |
| `NODE_ENV` | `production` | Production |

5. Also add your **Firebase** environment variables (copy from .env.local)

### For Netlify Deployment:

```powershell
# Install Netlify CLI if not already installed
npm i -g netlify-cli

# Login to Netlify
netlify login

# Deploy to production
netlify deploy --prod
```

**Set Environment Variables in Netlify Dashboard:**
1. Go to: https://app.netlify.com
2. Select your site
3. Go to: Site settings → Environment variables
4. Add the same variables as listed above for Vercel

### For Other Hosting (Custom Server, etc):

1. Build the application: `npm run build`
2. Copy `.next` folder to your server
3. Set environment variables on your server
4. Run: `npm start` or use PM2: `pm2 start npm --name "nusaride" -- start`

---

## ✅ Step 6: Post-Deployment Verification

### Immediately After Deployment (First 5 Minutes):

**Check these:**
- [ ] Website loads over **HTTPS** (SSL certificate valid)
- [ ] No "SANDBOX MODE" badges visible anywhere
- [ ] PayPal checkout opens real PayPal (not sandbox)
- [ ] Check browser console: `NEXT_PUBLIC_PAYPAL_MODE` should show "live"

### First Test Transaction (15 Minutes):

**Make a small real booking:**
1. [ ] Book a bike for small amount (€10-20)
2. [ ] Complete PayPal payment with real account
3. [ ] Verify booking confirmed
4. [ ] Check provider dashboard shows earnings
5. [ ] Test payout request if provider account setup

### First Day Monitoring:

- [ ] Monitor error logs in hosting dashboard
- [ ] Check PayPal transactions in business.paypal.com
- [ ] Verify payment success rate
- [ ] Test on mobile devices
- [ ] Check all payment flows work

---

## ⚠️ Critical Production Notes

### Real Money Warning
- ✅ **All transactions are real money now**
- ✅ PayPal will charge fees: **~2.9% + €0.35 per transaction**
- ✅ Provider payouts are **real money to real accounts**
- ✅ Test carefully with small amounts first

### PayPal Currency
- ✅ **In production, payouts use EUR** (not USD like sandbox)
- ✅ Your business account **must have EUR balance**
- ✅ Or enable auto-conversion (additional fees)
- ✅ Payouts arrive in **1-3 business days**

### Provider Requirements
- ✅ Providers need **real PayPal accounts**
- ✅ Provider PayPal accounts must **accept EUR**
- ✅ Test with your own provider account first

---

## 🔒 Security Checklist

Before going live, ensure:

- [ ] **HTTPS/SSL certificate** installed and valid
- [ ] **Environment variables** set in hosting platform (not in code)
- [ ] **`.env.local` NOT committed** to Git (should be in .gitignore)
- [ ] **Credentials secure** - only in hosting dashboard
- [ ] **CORS configured** for your production domain
- [ ] **Rate limiting** enabled (if applicable)
- [ ] **Monitoring tools** active (error tracking, analytics)

---

## 📞 What to Do If Issues Occur

### Payment Not Working
1. Check browser console for errors
2. Verify `NEXT_PUBLIC_PAYPAL_MODE=live` in network tab
3. Check PayPal dashboard for transaction status
4. Verify SSL certificate is valid

### Payout Failing
1. Check if EUR currency enabled in business account
2. Verify EUR balance available (or auto-conversion enabled)
3. Check provider PayPal email is correct
4. Review error in admin payout dashboard

### Need to Rollback to Sandbox
If critical issues occur:
```bash
# In .env.local
NEXT_PUBLIC_PAYPAL_MODE=sandbox

# Restore sandbox credentials
PAYPAL_CLIENT_ID=your_sandbox_client_id
PAYPAL_CLIENT_SECRET=your_sandbox_secret

# Rebuild and redeploy
npm run build
```

---

## 📊 Success Metrics to Monitor

### Week 1:
- Payment success rate (target: >95%)
- Average transaction completion time
- Error rate
- Customer feedback

### Ongoing:
- Monthly transaction volume
- PayPal fee costs
- Provider payout processing time
- Customer satisfaction

---

## ✨ You're Almost Live!

**Summary of what's ready:**
- ✅ PayPal Live credentials configured
- ✅ All code prepared for production
- ✅ UI updated (no sandbox elements in production)
- ✅ Currency handling fixed
- ✅ Documentation complete

**What you need to do:**
1. ✅ Update `.env.local` with live credentials (see Step 1)
2. ⏳ Provide production domain
3. ⏳ Test locally with production build
4. ⏳ Deploy to hosting platform
5. ⏳ Verify everything works

**Estimated time to go live: 30-60 minutes**

---

## 🎉 Ready to Launch

Once you provide your **production domain** and complete the steps above, your platform will be live and ready to process real payments!

**Need help? Let me know and I'll assist with any step!** 🚀
