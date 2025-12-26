# Bike Images

## Current Status
This directory contains **SVG placeholder images** generated automatically.

## Replacing with Real Images

To add real motorcycle images:

1. **Image Requirements:**
   - Format: JPG, PNG, or WebP (recommended)
   - Dimensions: 800x600px minimum (4:3 aspect ratio)
   - File size: < 500KB per image (optimize for web)
   - Quality: High-quality photos showing the bike clearly

2. **Naming Convention:**
   - Keep the same filenames: `bike-1`, `bike-2`, ... `bike-12`
   - Use `.jpg`, `.png`, or `.webp` extension

3. **Update Process:**
   ```bash
   # Replace SVG files with your images
   # Example: bike-1.svg → bike-1.jpg
   
   # Then update data/bikes.json
   # Change: "/assets/bikes/bike-1.svg"
   # To:     "/assets/bikes/bike-1.jpg"
   ```

4. **Recommended Sources:**
   - Your own motorcycle photos
   - Stock photo sites (Unsplash, Pexels)
   - Provider-supplied images
   - Professional photography

5. **Image Optimization:**
   ```bash
   # Use tools like:
   - TinyPNG (https://tinypng.com)
   - Squoosh (https://squoosh.app)
   - ImageOptim (Mac)
   - Or Next.js will optimize automatically
   ```

## Current Placeholders

| File | Bike |
|------|------|
| bike-1.svg | Honda Vario 125 |
| bike-2.svg | Yamaha NMAX 155 |
| bike-3.svg | Honda Beat Street |
| bike-4.svg | Kawasaki Ninja 250 |
| bike-5.svg | Honda PCX 160 |
| bike-6.svg | Yamaha MT-25 |
| bike-7.svg | Honda Scoopy |
| bike-8.svg | Royal Enfield Himalayan |
| bike-9.svg | Honda CB150R |
| bike-10.svg | Vespa Primavera 150 |
| bike-11.svg | Suzuki GSX-R150 |
| bike-12.svg | Yamaha Aerox 155 |

---

**Note:** The SVG placeholders are colorful gradients with bike numbers. They work fine for development but should be replaced with actual motorcycle photos for production.
