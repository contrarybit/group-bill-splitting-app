const fs = require('node:fs');
const path = require('node:path');

const distDirectory = path.resolve(__dirname, '..', 'dist');
const indexPath = path.join(distDirectory, 'index.html');
const baseUrl = process.env.EXPO_PUBLIC_BASE_URL;

if (!baseUrl || !baseUrl.startsWith('/') || baseUrl.endsWith('/')) {
  throw new Error(
    'EXPO_PUBLIC_BASE_URL must be a non-empty root-relative path without a trailing slash.',
  );
}

let html = fs.readFileSync(indexPath, 'utf8');
if (!html.includes('href="/manifest.json"') || !html.includes('href="/apple-touch-icon.png"')) {
  throw new Error('The PWA manifest or Apple touch icon link is missing from dist/index.html.');
}

html = html
  .replace('href="/manifest.json"', `href="${baseUrl}/manifest.json"`)
  .replace('href="/apple-touch-icon.png"', `href="${baseUrl}/apple-touch-icon.png"`);
fs.writeFileSync(indexPath, html);
fs.copyFileSync(indexPath, path.join(distDirectory, '404.html'));
