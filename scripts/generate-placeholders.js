const fs = require('fs');
const path = require('path');

// Simple SVG placeholder generator
function generatePlaceholderSVG(number) {
  const colors = [
    '#0ea5e9', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#06b6d4', '#10b981', '#f97316', '#6366f1', '#84cc16'
  ];
  
  const color = colors[number % colors.length];
  
  return `<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad${number}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${color};stop-opacity:0.7" />
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#grad${number})"/>
  <text x="50%" y="45%" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="white" text-anchor="middle">
    BIKE ${number}
  </text>
  <text x="50%" y="55%" font-family="Arial, sans-serif" font-size="24" fill="rgba(255,255,255,0.9)" text-anchor="middle">
    Placeholder Image
  </text>
  <circle cx="400" cy="350" r="80" fill="none" stroke="white" stroke-width="4" opacity="0.3"/>
  <circle cx="400" cy="350" r="60" fill="none" stroke="white" stroke-width="3" opacity="0.5"/>
</svg>`;
}

// Create directory if it doesn't exist
const dir = path.join(__dirname, '../public/assets/bikes');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Generate 12 placeholder images
for (let i = 1; i <= 12; i++) {
  const svg = generatePlaceholderSVG(i);
  const filename = path.join(dir, `bike-${i}.svg`);
  fs.writeFileSync(filename, svg);
  console.log(`Created ${filename}`);
}

console.log('\n✅ Generated 12 placeholder images!');
console.log('📝 Replace these SVG files with actual JPG images when available.');
