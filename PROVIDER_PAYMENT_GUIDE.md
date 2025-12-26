# Provider Payment & Withdrawal Guide

## Overview

The provider payment system is **fully implemented and functional**. Providers can:
- Connect their PayPal account for automatic payouts
- View earnings and transaction history
- Request manual withdrawals of available balance
- Configure payout preferences

## How It Works

### 1. Revenue Split

**Platform Commission:** 15%  
**Provider Share:** 85%

**Example:**
- Customer pays: €100
- Platform commission: €15
- You receive: €85

### 2. Payment Flow

```
Customer Books → Payment Processed → Booking Completed → Provider Payout
```

1. **Customer books a bike** and pays via PayPal
2. **Payment is held** until booking is completed
3. **After booking completion**, payout is triggered
4. **Provider receives** their 85% share via PayPal

---

## Setup Guide for Providers

### Step 1: Connect PayPal Account

1. **Navigate to Payout Settings**
   - Go to: `/provider/settings/payout`
   - Or: Dashboard → Settings → Payout

2. **Enter PayPal Email**
   - Enter the email associated with your PayPal account
   - This is where you'll receive payments

3. **Connect Account**
   - Click "Connect PayPal Account"
   - Account will be verified automatically
   - Status changes to "Active"

### Step 2: Configure Payout Preferences

Once your PayPal is connected, configure:

#### Automatic Payouts
- **Toggle:** Enable/Disable automatic payouts
- **When enabled:** Receive payments automatically when bookings complete
- **When disabled:** Request payouts manually

#### Minimum Payout Amount
- **Default:** €50
- **Range:** €10 - €1000
- **Purpose:** Payouts only process when balance exceeds this amount

#### Payout Frequency
- **Immediate:** After each completed booking
- **Daily:** Once per day (if balance > minimum)
- **Weekly:** Once per week
- **Monthly:** Once per month

---

## Viewing Your Earnings

### Earnings Dashboard (`/provider/earnings`)

**What You See:**
- **Total Earnings:** All-time earnings (your 85% share)
- **This Month:** Current month's earnings
- **Pending:** Earnings from active/pending bookings
- **Completed Bookings:** Count of finished rentals

**Transaction Details:**
- Bike details and rental period
- Subtotal, platform fee, your share
- Booking status
- Completion date

### Payouts Dashboard (`/provider/payouts`)

**Financial Summary:**
- **Total Earnings:** Lifetime earnings
- **Paid Out:** Amount already transferred to you
- **Pending:** Payouts being processed
- **Available:** Balance ready for withdrawal

**Transaction History:**
- Date and description
- Total amount and your share
- Payout status (Pending, Processing, Completed, Failed)
- PayPal payment ID

---

## Requesting Withdrawals

### Manual Withdrawal Process

1. **Check Available Balance**
   - Go to `/provider/payouts`
   - See "Available" card showing withdrawable amount

2. **Request Payout**
   - Click "Request Payout" button
   - Enter amount (must be ≥ minimum payout amount)
   - Click "Request Payout"

3. **Processing**
   - Payout is created in "Pending" status
   - Admin approval may be required
   - Processed to your PayPal account
   - Status updates to "Completed"

4. **Receive Payment**
   - Payment sent to your connected PayPal email
   - Check your PayPal account
   - Funds available immediately (sandbox) or 1-3 days (live)

### Withdrawal Requirements

✅ **Must have:**
- Active PayPal account connected
- Available balance ≥ minimum payout amount (default €50)
- No pending verification issues

❌ **Cannot withdraw if:**
- PayPal account not connected
- Balance below minimum
- Account suspended

---

## Payment Status Explained

### Booking Statuses

| Status | Meaning | Impact on Earnings |
|--------|---------|-------------------|
| **Pending** | Awaiting confirmation | No payout yet |
| **Confirmed** | Active rental | Earnings locked |
| **Completed** | Rental finished | Payout triggered |
| **Cancelled** | Booking cancelled | No earnings |

### Payout Statuses

| Status | Meaning | Action Required |
|--------|---------|----------------|
| **Pending** | Awaiting admin approval | Wait |
| **Processing** | Payment being sent | Wait |
| **Completed** | Money in your PayPal | None |
| **Failed** | Payment error | Contact support |
| **Cancelled** | Request cancelled | Re-request if needed |

---

## Sandbox Mode (Testing)

For development and testing, the system runs in **Sandbox Mode**:

### What This Means

✅ **Test Environment:**
- Uses PayPal sandbox accounts
- No real money transferred
- Safe for testing

✅ **Features Work:**
- All payout features functional
- Can request withdrawals
- View earnings and history

✅ **Test PayPal Accounts:**
- Get sandbox accounts from: https://developer.paypal.com/dashboard/accounts
- Use test accounts for receiving payments
- Balance is virtual

### Switching to Live Mode

When ready for production:
1. Update PayPal credentials to live
2. Set `NEXT_PUBLIC_PAYPAL_MODE=live`
3. Connect providers to real PayPal accounts
4. All payments become real

---

## Provider Setup Checklist

### Initial Setup
- [ ] Create provider account
- [ ] List your bikes
- [ ] Go to `/provider/settings/payout`
- [ ] Enter your PayPal email
- [ ] Connect PayPal account
- [ ] Verify account is "Active"

### Configure Preferences
- [ ] Enable/disable automatic payouts
- [ ] Set minimum payout amount
- [ ] Choose payout frequency
- [ ] Save settings

### Start Receiving Bookings
- [ ] Ensure bikes are published
- [ ] Accept booking requests
- [ ] Complete rentals
- [ ] Receive automatic payouts OR request manual withdrawals

---

## Common Scenarios

### Scenario 1: First Booking Completed

**What Happens:**
1. Customer completes booking for €100
2. Platform deducts €15 commission
3. Your €85 share is added to "Available Balance"
4. **If auto-payout enabled:** Payment sent automatically
5. **If manual:** Balance shows in "Available" card

### Scenario 2: Multiple Bookings

**Available Balance:**
```
Booking 1: €85 (your share)
Booking 2: €127.50 (your share)
Booking 3: €42.50 (your share)
---------------------------------
Total Available: €255
```

**Requesting Withdrawal:**
- You can withdraw up to €255
- Minimum is €50 (default)
- Request any amount between €50-€255

### Scenario 3: Weekly Payouts

**Settings:**
- Frequency: Weekly
- Minimum: €100
- Auto-payout: Enabled

**What Happens:**
- System checks balance every week
- If balance ≥ €100, payout is triggered
- If balance < €100, waits until next week
- Continues until threshold is met

---

## Troubleshooting

### Issue: "PayPal account not active"

**Solution:**
1. Go to `/provider/settings/payout`
2. Check PayPal connection status
3. If "Pending", click "Verify Account"
4. If failed, re-enter PayPal email and reconnect

### Issue: "Insufficient available balance"

**Check:**
- Available balance in `/provider/payouts`
- Minimum payout amount in settings
- Ensure requested amount ≤ available

**Solution:**
- Wait for more bookings to complete
- Or lower minimum payout amount in settings

### Issue: Payout shows "Failed"

**Possible Causes:**
- PayPal email incorrect
- PayPal account suspended
- Network/API error

**Solution:**
1. Verify PayPal email is correct
2. Check PayPal account status
3. Try requesting payout again
4. Contact support if persists

### Issue: Can't see earnings

**Check:**
1. Bookings must be in "COMPLETED" status
2. Only completed bookings generate earnings
3. Check `/provider/earnings` for transaction history

---

## API/Backend Details (Technical)

### Server Actions Used

```typescript
// Get payout settings
getProviderPayoutSettings(providerId)

// Save settings
saveProviderPayoutSettings(providerId, settings)

// Connect PayPal
connectPayPalAccount(providerId, email, name)

// Verify account
verifyProviderPayPalAccount(providerId)

// Get earnings summary
getProviderPayoutSummary(providerId)

// Get transaction history
getProviderPayoutHistory(providerId, limit)

// Request manual withdrawal
requestManualPayout(providerId, amount)
```

### Database Collections

**`providerPayoutSettings`:**
- Provider payout configuration
- PayPal account details
- Auto-payout preferences

**`payoutTransactions`:**
- All payout records
- Status tracking
- PayPal payment IDs

**`bookings`:**
- Linked to payouts
- Source of earnings

---

## Security & Best Practices

### For Providers

✅ **Do:**
- Use a valid PayPal business or personal account
- Keep PayPal email up to date
- Review payout history regularly
- Report any suspicious activity

❌ **Don't:**
- Share PayPal credentials
- Use someone else's PayPal account
- Request payouts for uncompleted bookings
- Manipulate booking statuses

### For Platform Admins

✅ **Do:**
- Verify provider identities
- Monitor payout transactions
- Handle disputes fairly
- Keep PayPal API credentials secure

❌ **Don't:**
- Store PayPal credentials in code
- Process payouts without verification
- Skip booking completion checks

---

## Support

### For Providers

**Questions about:**
- Setting up PayPal: See "Setup Guide" above
- Withdrawal process: See "Requesting Withdrawals"
- Earnings not showing: See "Troubleshooting"

**Need Help?**
- Email: support@nusaride.com
- In-app: Contact support

### For Developers

**Technical Documentation:**
- Server actions: `/app/actions/payouts.ts`
- PayPal integration: `/lib/paypal.ts`
- Payout library: `/lib/paypal-payout.ts`
- Types: `/lib/types/payout.ts`

---

## Quick Reference

### URLs

| Page | URL | Purpose |
|------|-----|---------|
| Payout Settings | `/provider/settings/payout` | Connect PayPal, configure preferences |
| Payouts Dashboard | `/provider/payouts` | View balance, request withdrawals, transaction history |
| Earnings Dashboard | `/provider/earnings` | View earnings breakdown and booking details |

### Key Numbers

- **Platform Commission:** 15%
- **Provider Share:** 85%
- **Default Minimum Payout:** €50
- **Minimum Allowed:** €10
- **Maximum Allowed:** €1000

### Payment Timeline

- **Sandbox:** Instant (test money)
- **Live:** 1-3 business days (real money)

---

**Last Updated:** December 2025  
**System Status:** Fully Functional ✅  
**Sandbox Mode:** Active for testing
