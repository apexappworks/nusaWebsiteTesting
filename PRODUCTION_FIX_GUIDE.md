# 🔧 Production Fix Guide - Bike Page Error

## Problem Identified

The bike detail pages and other pages are showing "Something went wrong" in production because:

1. ❌ **Wrong PayPal Mode**: Build was created with `NEXT_PUBLIC_PAYPAL_MODE=sandbox`
2. ❌ **Wrong Credentials**: Build has sandbox credentials instead of live
3. ❌ **Missing Base URL**: `NEXT_PUBLIC_BASE_URL` not set correctly for production

**Why it works locally but not in production:**
- Local uses your current `.env.local` (works fine)
- Production uses the build created earlier (has old sandbox config baked in)

---

## 🚀 Quick Fix (Automated)

**Run this one command:**

```powershell
.\FIX_PRODUCTION.ps1
```

This script will:
1. ✅ Backup your current `.env.local`
2. ✅ Update to production credentials
3. ✅ Rebuild with correct environment variables
4. ✅ Copy build to functions folder
5. ✅ Deploy to Firebase

**Time: ~10 minutes**

---

## 📝 Manual Fix (If Script Doesn't Work)

### Step 1: Update `.env.local`

Open `.env.local` and change these lines:

```bash
# Change from:
NEXT_PUBLIC_PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=AZBRXD0si2K1BA85j3Ma4UOkMDHgtOkXgSKhpFU9jYmS85tFHaS4S56bmZ4QfnK9_v-f7uwPgSRmenGH
PAYPAL_CLIENT_SECRET=EGwW_SXnpigI-pqeWlUhlbbhxUXYrBgEolWnWPESWiYh0YhpFUKBQXk2KaOAZDja4hwllqLd_791jhlM

# To:
NEXT_PUBLIC_PAYPAL_MODE=live
PAYPAL_CLIENT_ID=Afs03R-aP9tPCaCkNKdgVV4Es6gzv0J9bMxoG3i29eGOmS0HTOAXTuv9XWWgZqlMPskVpEzRyQ_G2wJu
PAYPAL_CLIENT_SECRET=EDcS2ezY5tbk8AERmq5N7okjDLs1Ku6JPVBJVNvoApfgvSLpPKhl-3Mb8GLiMha3RDBaqkWuFzClvk1w
```

Also add (if not present):
```bash
NEXT_PUBLIC_BASE_URL=https://nusawebsite-54dd0.firebaseapp.com
```

### Step 2: Clean and Rebuild

```powershell
# Remove old build
Remove-Item -Recurse -Force .next

# Build with new environment
cmd /c npm run build
```

### Step 3: Copy to Functions

```powershell
xcopy /E /I /Y .next functions\.next
xcopy /E /I /Y public functions\public
```

### Step 4: Deploy

```powershell
cmd /c firebase deploy
```

---

## ✅ After Deployment

**Test these pages:**
1. Homepage: https://nusawebsite-54dd0.web.app
2. Explore: https://nusawebsite-54dd0.web.app/en/explore
3. Bike Detail: https://nusawebsite-54dd0.web.app/en/bike/[any-bike-id]
4. About: https://nusawebsite-54dd0.web.app/en/about
5. Contact: https://nusawebsite-54dd0.web.app/en/contact

**All should work without errors!**

---

## 🔍 Why This Happened

Next.js **bakes environment variables into the build** at build time. 

When you run `npm run build`, it reads `.env.local` and embeds those values into the compiled code. So even though you deployed to Firebase, the build had the old sandbox configuration.

**Solution:** Rebuild with correct production environment variables, then deploy the new build.

---

## 📊 What's Changed

| Setting | Before (Sandbox) | After (Production) |
|---------|------------------|-------------------|
| PayPal Mode | `sandbox` | `live` ✅ |
| PayPal Client ID | Sandbox ID | Live ID ✅ |
| PayPal Secret | Sandbox Secret | Live Secret ✅ |
| Base URL | localhost/default | firebaseapp.com ✅ |

---

## ⚠️ Important Notes

1. **All payments will be REAL** after this fix
2. **Test with small amounts** (€10-20) first
3. **No more sandbox mode indicators** will appear
4. **Provider payouts use EUR** (not USD)

---

## 🆘 If Still Having Issues

1. Check browser console for specific errors
2. Check Firebase Functions logs: `firebase functions:log`
3. Verify `.env.local` has live credentials
4. Ensure you rebuilt after updating `.env.local`
5. Clear browser cache and try again

---

## 🎉 Success Indicators

After fix, you should see:
- ✅ All pages load without "Something went wrong"
- ✅ Bike detail pages work
- ✅ No "SANDBOX MODE" badges
- ✅ PayPal checkout opens real PayPal (not sandbox)
- ✅ Real money transactions work

---

**Run the automated script to fix everything in one go!**

```powershell
.\FIX_PRODUCTION.ps1
```
