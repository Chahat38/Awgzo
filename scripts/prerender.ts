/**
 * Build-time static pre-render.
 *
 * Vite produces a single SPA `dist/index.html`. This script writes one HTML file
 * per public route (plus `404.html`) with:
 *   - complete route-specific <head> tags (title, description, canonical, OG,
 *     Twitter) so crawlers that do not run JavaScript see the right metadata;
 *   - a small, semantic HTML skeleton inside #root so the first response is not
 *     an empty page. React replaces the skeleton when it mounts.
 *
 * Run automatically by `npm run build` after `vite build`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_OG_IMAGE,
  OG_IMAGE_ALT,
  SITE_URL,
  STATIC_SEO,
  type SeoEntry,
} from '../src/data/seo.ts';
import { AWGZO_PRODUCTS } from '../src/data/products.ts';
import { AWGZO_PROJECTS } from '../src/data/projects.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const esc = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

interface PageMeta {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'product';
  robots?: string;
  image?: string;
  imageAlt?: string;
}

const extraPages: Array<PageMeta & { skeleton: string }> = [];

for (const product of AWGZO_PRODUCTS) {
  extraPages.push({
    title: `${product.name} | AWGZO Products`,
    description: product.pitch.intro,
    path: `/products/${product.id}`,
    type: 'article',
    skeleton: `<main style="max-width:860px;margin:0 auto;padding:120px 24px 64px;font-family:system-ui,sans-serif;color:#f7f8f7">
      <p style="color:#e86d22;font-size:12px;letter-spacing:.18em;text-transform:uppercase">${esc(product.tag)}</p>
      <h1 style="font-size:clamp(32px,6vw,56px);line-height:1.05;margin:12px 0">${esc(product.name)}</h1>
      <p style="font-size:18px;color:#ee8a52;margin:0 0 16px">${esc(product.pitch.headline)}</p>
      <p style="max-width:640px;line-height:1.7;color:#9fa3a5">${esc(product.pitch.intro)}</p>
      <p style="margin-top:28px"><a href="/products" style="color:#e86d22">Back to Products</a></p>
    </main>`,
  });
}

for (const project of AWGZO_PROJECTS) {
  extraPages.push({
    title: `${project.title} | AWGZO`,
    description: project.shortDescription,
    path: `/work/${project.slug}`,
    type: 'article',
    skeleton: `<main style="max-width:860px;margin:0 auto;padding:120px 24px 64px;font-family:system-ui,sans-serif;color:#f7f8f7">
      <p style="color:#e86d22;font-size:12px;letter-spacing:.18em;text-transform:uppercase">${esc(project.category)}</p>
      <h1 style="font-size:clamp(32px,6vw,56px);line-height:1.05;margin:12px 0">${esc(project.title)}</h1>
      <p style="max-width:640px;line-height:1.7;color:#9fa3a5">${esc(project.shortDescription)}</p>
      <p style="max-width:640px;line-height:1.7;color:#9fa3a5">${esc(project.overview)}</p>
      <p style="margin-top:28px"><a href="/#portfolio-showcase" style="color:#e86d22">Back to Selected Work</a></p>
    </main>`,
  });
}

function staticSkeleton(entry: SeoEntry): string {
  const heading =
    entry.path === '/'
      ? '<h1 style="font-size:clamp(40px,7vw,72px);line-height:1.02;margin:12px 0">Your Tech &amp;<br />Marketing Wizards</h1>'
      : `<h1 style="font-size:clamp(36px,6vw,64px);line-height:1.05;margin:12px 0">${esc(entry.h1)}</h1>`;
  const points = entry.points
    .map((point) => `<li style="margin:8px 0">${esc(point)}</li>`)
    .join('');
  return `<main style="max-width:960px;margin:0 auto;padding:120px 24px 64px;font-family:system-ui,sans-serif;color:#f7f8f7">
      <p style="color:#e86d22;font-size:12px;letter-spacing:.18em;text-transform:uppercase">AWGZO &mdash; AR VR XR agency</p>
      ${heading}
      <p style="max-width:640px;line-height:1.7;color:#9fa3a5">${esc(entry.intro)}</p>
      <ul style="max-width:640px;line-height:1.6;color:#c9cdcf;padding-left:20px">${points}</ul>
      <nav aria-label="Primary" style="margin-top:28px;display:flex;flex-wrap:wrap;gap:16px">
        <a href="/services" style="color:#e86d22">Services</a>
        <a href="/products" style="color:#e86d22">Products</a>
        <a href="/about" style="color:#e86d22">About</a>
        <a href="/contact" style="color:#e86d22">Contact</a>
      </nav>
    </main>`;
}

function headBlock(meta: PageMeta): string {
  const url = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`;
  const image = meta.image ?? DEFAULT_OG_IMAGE;
  const imageAlt = meta.imageAlt ?? OG_IMAGE_ALT;
  const tags = [
    `<title data-static-seo="true">${esc(meta.title)}</title>`,
    `<meta data-static-seo="true" name="description" content="${esc(meta.description)}" />`,
    `<link data-static-seo="true" rel="canonical" href="${esc(url)}" />`,
    `<meta data-static-seo="true" property="og:type" content="${meta.type ?? 'website'}" />`,
    `<meta data-static-seo="true" property="og:site_name" content="AWGZO" />`,
    `<meta data-static-seo="true" property="og:url" content="${esc(url)}" />`,
    `<meta data-static-seo="true" property="og:title" content="${esc(meta.title)}" />`,
    `<meta data-static-seo="true" property="og:description" content="${esc(meta.description)}" />`,
    `<meta data-static-seo="true" property="og:image" content="${esc(image)}" />`,
    `<meta data-static-seo="true" property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta data-static-seo="true" name="twitter:card" content="summary_large_image" />`,
    `<meta data-static-seo="true" name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta data-static-seo="true" name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta data-static-seo="true" name="twitter:image" content="${esc(image)}" />`,
    `<meta data-static-seo="true" name="twitter:image:alt" content="${esc(imageAlt)}" />`,
  ];
  if (meta.robots) {
    tags.push(`<meta data-static-seo="true" name="robots" content="${esc(meta.robots)}" />`);
  }
  return `    ${tags.join('\n    ')}\n`;
}

function render(template: string, meta: PageMeta, skeleton: string): string {
  let html = template
    .replace(/<title[^>]*data-static-seo[\s\S]*?<\/title>\s*/i, '')
    .replace(/<(?:meta|link)[^>]*data-static-seo[^>]*>\s*/gi, '');
  html = html.replace('</head>', `${headBlock(meta)}  </head>`);
  html = html.replace(
    /<div id="root"><\/div>/,
    `<div id="root">${skeleton}</div>`
  );
  // Mark the pre-rendered page for the client cleanup/analytics.
  return html.replace('<html ', '<html data-prerendered="true" ');
}

function writeRoute(routePath: string, html: string) {
  const clean = routePath.replace(/^\//, '');
  // Directory-style output (`/services` -> `dist/services/index.html`) so Apache
  // (Hostinger) and Vercel both serve the pre-rendered file directly instead of
  // falling back to the SPA shell.
  const file =
    clean === '' ? path.join(DIST, 'index.html') : path.join(DIST, clean, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf-8');
  console.log(`  prerendered ${routePath === '/' ? '/' : `/${clean}`}`);
}

function main() {
  const templatePath = path.join(DIST, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run `vite build` first.');
  }
  const template = fs.readFileSync(templatePath, 'utf-8');

  console.log('Pre-rendering routes…');
  for (const entry of Object.values(STATIC_SEO)) {
    const html = render(
      template,
      {
        title: entry.title,
        description: entry.description,
        path: entry.path,
      },
      staticSkeleton(entry)
    );
    writeRoute(entry.path, html);
  }

  for (const page of extraPages) {
    writeRoute(page.path, render(template, page, page.skeleton));
  }

  // Real 404 page (Apache ErrorDocument + static hosts).
  const notFound: PageMeta = {
    title: 'Page not found | AWGZO',
    description:
      'The page you are looking for does not exist. Explore AWGZO services, products, work or contact the studio.',
    path: '/404',
    robots: 'noindex, follow',
  };
  const notFoundSkeleton = `<main style="max-width:720px;margin:0 auto;padding:120px 24px 64px;font-family:system-ui,sans-serif;color:#f7f8f7">
      <p style="color:#e86d22;font-size:12px;letter-spacing:.18em;text-transform:uppercase">404 &mdash; Not found</p>
      <h1 style="font-size:clamp(32px,6vw,56px);line-height:1.05;margin:12px 0">This page took a wrong turn.</h1>
      <p style="line-height:1.7;color:#9fa3a5">The link may be out of date, or the page may have moved.</p>
      <nav style="margin-top:28px;display:flex;flex-wrap:wrap;gap:16px">
        <a href="/" style="color:#e86d22">Home</a>
        <a href="/services" style="color:#e86d22">Services</a>
        <a href="/products" style="color:#e86d22">Products</a>
        <a href="/contact" style="color:#e86d22">Contact</a>
      </nav>
    </main>`;
  fs.writeFileSync(
    path.join(DIST, '404.html'),
    render(template, notFound, notFoundSkeleton),
    'utf-8'
  );
  console.log('  prerendered /404.html');

  writeSitemap();

  console.log(`Pre-rendered ${Object.keys(STATIC_SEO).length + extraPages.length} pages + 404.`);
}

/**
 * Build-time sitemap. Only canonical, indexable URLs are listed:
 * /preview, /404 and the legacy `?section=` forms are excluded.
 */
function writeSitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const entries: Array<{ loc: string; changefreq: string; priority: string }> = [
    { loc: '/', changefreq: 'weekly', priority: '1.0' },
    { loc: '/services', changefreq: 'monthly', priority: '0.9' },
    { loc: '/products', changefreq: 'monthly', priority: '0.9' },
    { loc: '/about', changefreq: 'monthly', priority: '0.7' },
    { loc: '/contact', changefreq: 'yearly', priority: '0.7' },
  ];
  for (const product of AWGZO_PRODUCTS) {
    entries.push({
      loc: `/products/${product.id}`,
      changefreq: 'monthly',
      priority: '0.8',
    });
  }
  for (const project of AWGZO_PROJECTS) {
    entries.push({
      loc: `/work/${project.slug}`,
      changefreq: 'yearly',
      priority: '0.6',
    });
  }

  const body = entries
    .map(
      (entry) => `  <url>
    <loc>${SITE_URL}${entry.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), xml, 'utf-8');
  console.log(`  sitemap ${entries.length} URLs`);
}

main();
