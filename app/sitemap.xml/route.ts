import bikesData from '@/data/bikes.json';
import type { Bike } from '@/lib/types';

const bikes = bikesData as Bike[];

export function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nusaride.com';
  
  const staticPages = [
    '',
    '/explore',
    '/login',
    '/register',
  ];

  const bikePages = bikes.map((bike) => `/bike/${bike.id}`);

  const allPages = [...staticPages, ...bikePages];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${baseUrl}${page}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>${page === '' ? 'daily' : page.startsWith('/bike/') ? 'weekly' : 'monthly'}</changefreq>
    <priority>${page === '' ? '1.0' : page === '/explore' ? '0.9' : '0.7'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
