# ⚡ Quick Setup - 3 Steps to Production

## ✅ Step 1: Update .env.local (2 minutes)

Open `c:\Users\Developers\Desktop\web-code\nusawebsite\.env.local` and change these 3 lines:

```bash
# Change from sandbox to live
NEXT_PUBLIC_PAYPAL_MODE=live

# Replace with live credentials
PAYPAL_CLIENT_ID=Afs03R-aP9tPCaCkNKdgVV4Es6gzv0J9bMxoG3i29eGOmS0HTOAXTuv9XWWgZqlMPskVpEzRyQ_G2wJu
PAYPAL_CLIENT_SECRET=EDcS2ezY5tbk8AERmq5N7okjDLs1Ku6JPVBJVNvoApfgvSLpPKhl-3Mb8GLiMha3RDBaqkWuFzClvk1w
```

**That's it for configuration!** Keep all other variables as they are.

---

## ⚡ Step 2: Test Locally (10 minutes)

```powershell
# Build production version
npm run build

# Run production build
npm run start
```

**Visit:** http://localhost:3000

**Test checklist:**
- [ ] No "SANDBOX MODE" badges visible
- [ ] Make small booking (€10-20) - **REAL PAYMENT**
- [ ] Verify booking confirmed
- [ ] Check payment in business.paypal.com

**⚠️ This charges real money - test with small amount!**

---

## 🚀 Step 3: Deploy (10 minutes)

### Vercel (Recommended):
```powershell
vercel --prod
```

Set these in Vercel Dashboard → Settings → Environment Variables:
- `NEXT_PUBLIC_PAYPAL_MODE` = `live`
- `PAYPAL_CLIENT_ID` = `Afs03R-aP9tPCaCkNKdgVV4Es6gzv0J9bMxoG3i29eGOmS0HTOAXTuv9XWWgZqlMPskVpEzRyQ_G2wJu`
- `PAYPAL_CLIENT_SECRET` = `EDcS2ezY...` (mark as secret)
- `NEXT_PUBLIC_BASE_URL` = `https://your-domain.com`

### Netlify:
```powershell
netlify deploy --prod
```

Set same environment variables in Netlify dashboard.

---

## ✅ Done!

**After deployment:**
1. Verify HTTPS working
2. Test small booking on live site
3. Monitor for 24 hours

**Total time: ~30 minutes** 🎉
