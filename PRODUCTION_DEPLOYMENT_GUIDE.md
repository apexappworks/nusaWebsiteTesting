# Production Deployment Guide

## 📋 Complete Checklist for Going Live

This guide covers switching from **sandbox/test mode** to **production/live mode** for the entire Nusa Ride platform.

---

## STEP 1: Gather Production Credentials

### Required Information

#### 1.1 PayPal Production Credentials

**Get from:** https://developer.paypal.com/dashboard/applications/live

```
✅ Live Client ID: _______________________________________
✅ Live Secret: __________________________________________
```

**Steps:**
1. Log into PayPal Developer Dashboard
2. Switch to **"Live"** tab (not "Sandbox")
3. Navigate to **Apps & Credentials**
4. Select your app or create new one
5. Copy **Client ID** and **Secret**

#### 1.2 PayPal Business Account Setup

**Verify your business account has:**

- [x] **Business account** (not personal)
- [x] **Multi-currency enabled** (EUR + USD)
- [x] **Payouts feature activated**
- [x] **EUR balance** funded or auto-conversion enabled
- [x] **API permissions** granted to your app

**To verify:**
```
1. Log into business.paypal.com
2. Settings → Account Settings
3. Payment Preferences → Block payments = OFF
4. Wallet → Currencies → Add EUR if missing
5. Settings → Account permissions → API access = Enabled
```

#### 1.3 Production Domain

```
Production URL: _________________________________________
Example: https://nusaride.com or https://www.nusaride.com
```

---

## STEP 2: Environment Configuration

### Files to Update

#### 2.1 `.env.local` (Critical - Production Values)

**Update these variables:**

```bash
# ============================================
# PRODUCTION ENVIRONMENT VARIABLES
# ============================================

# PayPal - LIVE MODE
NEXT_PUBLIC_PAYPAL_MODE=live
PAYPAL_CLIENT_ID=your_live_client_id_here
PAYPAL_CLIENT_SECRET=your_live_secret_here

# Production URL
NEXT_PUBLIC_BASE_URL=https://your-production-domain.com

# Firebase (if using production project)
NEXT_PUBLIC_FIREBASE_API_KEY=your_production_firebase_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_production_project_id
# ... other Firebase production keys

# ============================================
# SECURITY - PRODUCTION
# ============================================
NODE_ENV=production
```

#### 2.2 `.env.production` (For Build Time)

Create this file with:

```bash
# Production build environment
NEXT_PUBLIC_PAYPAL_MODE=live
NEXT_PUBLIC_BASE_URL=https://your-production-domain.com
NODE_ENV=production
```

#### 2.3 Hosting Platform Environment Variables

**If deploying to Vercel/Netlify/etc:**

Add these in your hosting dashboard:

| Variable | Value | Type |
|----------|-------|------|
| `NEXT_PUBLIC_PAYPAL_MODE` | `live` | Plain text |
| `PAYPAL_CLIENT_ID` | `your_live_client_id` | Secret |
| `PAYPAL_CLIENT_SECRET` | `your_live_secret` | Secret |
| `NEXT_PUBLIC_BASE_URL` | `https://yourdomain.com` | Plain text |
| `NODE_ENV` | `production` | Plain text |

---

## STEP 3: Code Changes Required

### Files That Reference Sandbox Mode

#### 3.1 Customer Payment UI
**File:** `components/PayPalCheckout.tsx`
- Remove "SANDBOX MODE" badge
- Remove test/simulated payment option
- Update messaging

#### 3.2 Provider Payout Settings
**File:** `app/[locale]/provider/settings/payout/page.tsx`
- Remove sandbox mode indicator
- Update help text from test to live
- Remove sandbox warnings

#### 3.3 Provider Payouts Dashboard
**File:** `app/[locale]/provider/payouts/page.tsx`
- Remove test mode banner
- Update currency display logic
- Remove sandbox notifications

#### 3.4 Admin Panel
**Files:** Admin payout management pages
- Remove sandbox warnings
- Update confirmation dialogs
- Add production safety checks

#### 3.5 Core Libraries
**Files:**
- `lib/paypal.ts` - Already configured via env vars ✅
- `lib/paypal-payout.ts` - Already configured via env vars ✅

---

## STEP 4: UI/UX Changes for Production

### Remove/Update These Elements:

#### Customer Facing:
- ❌ Remove "SANDBOX MODE" badges
- ❌ Remove "Test Payment" buttons
- ❌ Remove sandbox account references
- ✅ Add real payment security badges
- ✅ Update terms of service links
- ✅ Add real customer support info

#### Provider Dashboard:
- ❌ Remove "Testing Mode" warnings
- ❌ Remove sandbox PayPal account mentions
- ✅ Add real payout timeline info (1-3 days)
- ✅ Update help documentation links
- ✅ Add production support contact

#### Admin Panel:
- ❌ Remove sandbox indicators
- ✅ Add production confirmation dialogs
- ✅ Add audit logging
- ✅ Add safety warnings for refunds/payouts

---

## STEP 5: Security Hardening

### Pre-Deployment Security Checklist

- [ ] **No credentials in code** - All in env vars
- [ ] **HTTPS enforced** - Redirect HTTP to HTTPS
- [ ] **CORS configured** - Only allow production domain
- [ ] **Rate limiting** - Prevent API abuse
- [ ] **Input validation** - All user inputs sanitized
- [ ] **SQL injection protection** - Use parameterized queries
- [ ] **XSS protection** - Sanitize outputs
- [ ] **CSRF tokens** - Protect forms
- [ ] **Payment verification** - Server-side amount checks
- [ ] **Webhook signatures** - Verify PayPal webhooks

### Recommended Additions:

```typescript
// Add to middleware or API routes
if (process.env.NODE_ENV === 'production') {
  // Enforce HTTPS
  if (!request.url.startsWith('https://')) {
    return redirect('https://' + request.url);
  }
  
  // Verify origin
  const allowedOrigins = [process.env.NEXT_PUBLIC_BASE_URL];
  if (!allowedOrigins.includes(request.headers.origin)) {
    return new Response('Forbidden', { status: 403 });
  }
}
```

---

## STEP 6: Database Preparation

### Pre-Launch Database Tasks

#### 6.1 Backup
```bash
# Backup Firebase/database before launch
# Follow your database backup procedures
```

#### 6.2 Clean Test Data
```
- [ ] Remove sandbox test bookings
- [ ] Clear test provider accounts (or keep as real)
- [ ] Remove test payout transactions
- [ ] Verify production user accounts
```

#### 6.3 Production Data
```
- [ ] Real bike listings ready
- [ ] Real provider accounts verified
- [ ] Payment settings configured
- [ ] Admin accounts secured
```

---

## STEP 7: Testing in Production

### Initial Testing Checklist

**IMPORTANT:** Test with real small amounts first!

#### 7.1 Customer Payment Flow
```
Test: Small real booking (€10-20)
1. [ ] Customer can browse bikes
2. [ ] Booking creation works
3. [ ] PayPal payment popup appears
4. [ ] Real payment processes
5. [ ] Booking confirmed
6. [ ] Email notifications sent
7. [ ] Dashboard updated
```

#### 7.2 Provider Payout Flow
```
Test: Complete a small booking
1. [ ] Complete test booking
2. [ ] Payout transaction created
3. [ ] Provider sees earning in dashboard
4. [ ] Admin can approve payout
5. [ ] Real money sent to provider PayPal
6. [ ] Provider receives funds (1-3 days)
7. [ ] Transaction marked complete
```

#### 7.3 Refund Flow (If Implemented)
```
Test: Refund a small payment
1. [ ] Admin initiates refund
2. [ ] PayPal processes refund
3. [ ] Customer receives money back
4. [ ] Booking status updated
5. [ ] Provider payout adjusted
```

#### 7.4 Edge Cases
```
1. [ ] Payment cancellation
2. [ ] Payment failure handling
3. [ ] Insufficient funds (provider)
4. [ ] Invalid PayPal accounts
5. [ ] Network errors
```

---

## STEP 8: Deployment Process

### Recommended Deployment Flow

#### 8.1 Local Production Build Test

```bash
# Set production env
$env:NEXT_PUBLIC_PAYPAL_MODE="live"

# Build
npm run build

# Test production build locally
npm run start

# Verify on http://localhost:3000
# Test payment flow with small real amount
```

#### 8.2 Deploy to Staging (Recommended)

```bash
# Deploy to staging environment first
# Test all flows with real small amounts
# Verify everything works
# Then deploy to production
```

#### 8.3 Production Deployment

**For Vercel:**
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Set environment variables in Vercel dashboard
```

**For Netlify:**
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod

# Set environment variables in Netlify dashboard
```

**For Custom Server:**
```bash
# Build
npm run build

# Copy .next folder to server
# Set environment variables on server
# Start with PM2 or similar
pm2 start npm --name "nusaride" -- start
```

---

## STEP 9: Post-Deployment Verification

### Immediate Checks (First Hour)

```
1. [ ] Website loads over HTTPS
2. [ ] SSL certificate valid
3. [ ] PayPal mode = live (check console/network)
4. [ ] No sandbox references visible
5. [ ] Customer payment flow works
6. [ ] Provider dashboard accessible
7. [ ] Admin panel functional
8. [ ] Email notifications sending
9. [ ] Database connections stable
10. [ ] Error logging working
```

### First Day Monitoring

```
1. [ ] Monitor error logs
2. [ ] Check PayPal dashboard for transactions
3. [ ] Verify payment success rate
4. [ ] Test with multiple payment methods
5. [ ] Check mobile responsiveness
6. [ ] Monitor server performance
7. [ ] Review customer feedback
```

### First Week Tasks

```
1. [ ] Complete first real payout
2. [ ] Verify payout delivery (1-3 days)
3. [ ] Monitor refund requests
4. [ ] Check for bugs/issues
5. [ ] Collect user feedback
6. [ ] Optimize based on metrics
7. [ ] Scale resources if needed
```

---

## STEP 10: Monitoring & Maintenance

### Daily Monitoring

```
✅ PayPal dashboard - Transaction status
✅ Error logs - Server/client errors
✅ Payment success rate - Should be >95%
✅ Payout queue - Pending approvals
✅ Customer support - Issues/complaints
✅ Server health - Uptime, performance
```

### Weekly Reviews

```
✅ Financial reconciliation - PayPal vs database
✅ Payout processing - Timely provider payments
✅ Dispute management - Handle chargebacks
✅ Security audit - Review access logs
✅ Performance metrics - Speed, uptime
```

### Monthly Tasks

```
✅ Backup verification - Test restore process
✅ Security updates - Patch vulnerabilities
✅ Feature updates - Deploy improvements
✅ Financial reporting - Revenue, fees
✅ User satisfaction - Surveys, feedback
```

---

## 🚨 Emergency Procedures

### If Payment Issues Occur

**Immediate Actions:**
1. Check PayPal dashboard for API status
2. Review error logs for patterns
3. Test payment flow yourself
4. Contact PayPal support if API issues
5. Enable maintenance mode if critical

**Rollback Process:**
```bash
# If critical issues, rollback to previous version
vercel rollback  # For Vercel
# or
git revert HEAD
git push
# Redeploy previous version
```

### If Payout Issues Occur

**Immediate Actions:**
1. Pause automatic payouts (set auto-payout = false)
2. Review failed payout details
3. Check PayPal account currency balance
4. Verify provider PayPal accounts valid
5. Process manually if needed

### If Database Issues Occur

**Immediate Actions:**
1. Check database connection
2. Review database logs
3. Restore from backup if corrupted
4. Scale database resources if overloaded
5. Contact hosting support

---

## 📊 Success Metrics

### KPIs to Track

**Payment Success Rate:**
- Target: >95% successful payments
- Monitor: Failed payment reasons
- Optimize: Checkout flow if below target

**Payout Processing Time:**
- Target: <24 hours admin approval
- Target: 1-3 days PayPal delivery
- Monitor: Provider satisfaction

**System Uptime:**
- Target: 99.9% uptime
- Monitor: Downtime incidents
- Optimize: Infrastructure scaling

**Customer Satisfaction:**
- Target: >4.5/5 rating
- Monitor: Support tickets
- Optimize: UX improvements

---

## 📞 Support Contacts

### When Things Go Wrong

**PayPal Support:**
- Business Support: https://www.paypal.com/businesshelp
- Phone: 1-888-221-1161 (US) or country-specific
- Developer Support: https://developer.paypal.com/support/

**Hosting Support:**
- Vercel: https://vercel.com/support
- Netlify: https://www.netlify.com/support/
- Your hosting provider's contact

**Emergency Contacts:**
- Your team's emergency contact list
- On-call developer
- System administrator

---

## ✅ Final Pre-Launch Checklist

### Legal & Compliance
- [ ] Terms of Service published
- [ ] Privacy Policy published
- [ ] Cookie consent implemented
- [ ] GDPR compliance (if EU)
- [ ] Payment processing license (if required)
- [ ] Business insurance reviewed

### Technical
- [ ] All tests passing
- [ ] Production credentials configured
- [ ] SSL certificate installed
- [ ] Backup system tested
- [ ] Monitoring tools active
- [ ] Error tracking enabled

### Business
- [ ] Customer support ready
- [ ] Provider support ready
- [ ] Admin trained
- [ ] Emergency procedures documented
- [ ] Marketing materials ready

### Financial
- [ ] PayPal business account verified
- [ ] Multi-currency enabled
- [ ] EUR balance funded
- [ ] Accounting system ready
- [ ] Financial reporting setup

---

## 🎉 Launch Day

### Hour 0 - Go Live
1. Deploy production build
2. Verify all systems green
3. Test small transaction yourself
4. Monitor closely for first hour

### Hour 1-24 - Active Monitoring
1. Watch error logs continuously
2. Respond to any issues immediately
3. Test various scenarios
4. Collect feedback

### Day 2-7 - Stabilization
1. Continue monitoring
2. Fix any discovered issues
3. Optimize based on real usage
4. Prepare for scale

### Week 2+ - Normal Operations
1. Regular monitoring schedule
2. Continuous improvement
3. Feature development
4. Growth optimization

---

**Good luck with your launch! 🚀**

_Remember: Test with small real amounts first, monitor closely, and be ready to respond to issues quickly._
