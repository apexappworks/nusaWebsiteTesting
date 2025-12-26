# Firebase Realtime Database Setup

## 1. Import Seed Data

1. Go to [Firebase Console → Realtime Database](https://console.firebase.google.com/project/nusawebsite-54dd0/database)
2. Click the **⋮** (three dots) menu in the top right
3. Select **Import JSON**
4. Choose `rtdb-seed.json` from this directory
5. Click **Import**

This will create the following structure:
- `/bikes` - All motorcycle listings
- `/providers` - Rental providers information
- `/areas` - Location areas (Kuta, Senggigi, Mataram)
- `/catalog` - Indexed bike IDs by area, type, and price bucket

## 2. Deploy Security Rules

### Option A: Firebase Console (Quick)
1. Go to [Firebase Console → Realtime Database → Rules](https://console.firebase.google.com/project/nusawebsite-54dd0/database/rules)
2. Copy the contents of `database.rules.json` from the project root
3. Paste into the Rules editor
4. Click **Publish**

### Option B: Firebase CLI (Recommended for production)
```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy rules only
firebase deploy --only database
```

## 3. Verify Setup

After importing data and deploying rules:

1. **Check Data Structure**:
   - Navigate to Realtime Database in Firebase Console
   - Verify `/bikes`, `/providers`, `/areas`, and `/catalog` exist

2. **Test Read Access**:
   - Open your app at `http://localhost:3000/en/explore`
   - Bikes should load from RTDB
   - Check browser console for `[RTDB]` logs

3. **Test Write Access** (requires authentication):
   - Sign in to your app
   - Go to a bike detail page
   - Select dates and click "Book Now"
   - Check `/users/{your-uid}/draftBooking` in RTDB

## Security Rules Summary

- **Public Read**: `/bikes`, `/providers`, `/areas`, `/catalog`
- **Public Write**: None
- **User Read/Write**: `/users/{uid}` (own data only)
- **Draft Bookings**: `/users/{uid}/draftBooking` (authenticated users only)

## Data Model

### Bike Document
```json
{
  "id": "bike-001",
  "name": "Honda Vario 125",
  "type": "scooter",
  "cc": 125,
  "area": "Kuta",
  "pricePerDayEUR": 12,
  "rating": 4.8,
  "reviews": 127,
  "features": ["..."],
  "tags": ["..."],
  "images": {
    "card": "/path/to/image.svg",
    "gallery": ["..."]
  },
  "providerId": "provider-01",
  "createdAt": 1699000000000
}
```

### Draft Booking
```json
{
  "bikeId": "bike-005",
  "pickUpDate": "2024-11-15T10:00:00Z",
  "returnDate": "2024-11-20T10:00:00Z",
  "createdAt": 1699123456789,
  "currency": "EUR"
}
```

## Troubleshooting

**Data not loading?**
- Check browser console for RTDB errors
- Verify `.env.local` has correct Firebase config
- Ensure RTDB is enabled in Firebase Console

**Permission denied errors?**
- Verify security rules are deployed
- Check user is authenticated for write operations
- Confirm rule paths match your data structure

**Stale data?**
- RTDB uses real-time listeners
- Data updates automatically
- Check network tab for active connections
