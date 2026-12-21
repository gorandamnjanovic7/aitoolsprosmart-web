import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  SITE_NAME,
  V10_PUBLIC_SEO_ROUTES,
  resolveSeoForPath,
} from '../src/seo/v10SeoRegistry.js';

const dist = join(import.meta.dirname, '..', 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeJsonLdScript(jsonString) {
  return jsonString.replace(/</g, '\\u003c');
}

function renderStaticSeoHtml(entry) {
  const seo = resolveSeoForPath(entry.path);
  if (!seo.isPublic || seo.noIndex) {
    throw new Error('Refusing to pre-render non-public route: ' + entry.path);
  }
  if (/^\/(?:obsidian-gold|goran|admin|dashboard|trezor|my-vault|pitch|media|promo)/i.test(entry.path)) {
    throw new Error('Blocked private route from static SEO pre-render: ' + entry.path);
  }

  const diskImage = join(dist, seo.imagePath.replace(/^\/+/, ''));
  if (!existsSync(diskImage)) {
    throw new Error('Missing preview image in dist/: ' + seo.imagePath + ' (route: ' + entry.path + ')');
  }

  const values = new Map(
    Object.entries({
      title: seo.title,
      description: seo.description,
      robots: seo.robots,
      googlebot: seo.googlebot,
      canonical: seo.canonicalUrl,
      thumbnail: seo.imageUrl,
      'og:site_name': SITE_NAME,
      'og:type': seo.ogType,
      'og:title': seo.title,
      'og:description': seo.description,
      'og:url': seo.canonicalUrl,
      'og:image': seo.imageUrl,
      'og:image:secure_url': seo.imageUrl,
      'og:image:type': seo.imageType,
      'og:image:width': seo.imageWidth,
      'og:image:height': seo.imageHeight,
      'og:image:alt': seo.imageAlt,
      'twitter:card': 'summary_large_image',
      'twitter:title': seo.title,
      'twitter:description': seo.description,
      'twitter:image': seo.imageUrl,
    })
  );

  const end = template.indexOf('</head>');
  if (end < 0) throw new Error('Missing closing </head> tag in dist/index.html');

  const seen = new Set();
  let replacedJsonLd = false;
  const tags =
    /<script\b[^>]*>[\s\S]*?<\/script>|<title\b[^>]*>[^<]*<\/title>|<(?:meta|link)\b[^>]*>/gi;

  const head = template.slice(0, end).replace(tags, (tag) => {
    if (tag.startsWith('<script')) {
      if (/type="application\/ld\+json"/i.test(tag) && !replacedJsonLd) {
        replacedJsonLd = true;
        return `<script data-rh="true" type="application/ld+json">${escapeJsonLdScript(
          JSON.stringify(seo.jsonLd)
        )}</script>`;
      }
      return tag;
    }

    const key = tag.startsWith('<title')
      ? 'title'
      : tag.match(/\s(?:name|property|rel)="([^"]+)"/)?.[1];

    if (!values.has(key)) return tag;
    if (seen.has(key)) throw new Error('Duplicate head tag in template: ' + key);
    seen.add(key);

    const value = escapeHtml(values.get(key));
    if (key === 'title') return tag.replace(/>[^<]*</, () => '>' + value + '<');

    const attr = key === 'canonical' ? 'href' : 'content';
    const pattern = new RegExp(attr + '="[^"]*"');
    if (!pattern.test(tag)) throw new Error('Missing attribute ' + attr + ' for ' + key);
    return tag.replace(pattern, () => attr + '="' + value + '"');
  });

  for (const key of values.keys()) {
    if (!seen.has(key)) throw new Error('Missing required template tag: ' + key);
  }
  if (!replacedJsonLd) {
    throw new Error('Missing JSON-LD script block in dist/index.html template');
  }

  // Update the visually-hidden crawler fallback H1/description inside #root for non-root pages
  let body = template.slice(end);
  if (entry.path !== '/') {
    body = body.replace(
      /<h1>[\s\S]*?<\/h1>/,
      () => `<h1>${escapeHtml(seo.title)}</h1>`
    );
    body = body.replace(
      /<p>[\s\S]*?<\/p>/,
      () => `<p>${escapeHtml(seo.description)}</p>`
    );
  }

  return head + body;
}

let generatedSubRoutes = 0;
for (const entry of V10_PUBLIC_SEO_ROUTES) {
  const html = renderStaticSeoHtml(entry);
  if (entry.path === '/') {
    writeFileSync(join(dist, 'index.html'), html, 'utf8');
  } else {
    const cleanRel = entry.path.replace(/^\/+/, '');
    const dir = join(dist, cleanRel);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), html, 'utf8');
    generatedSubRoutes += 1;
  }
}

console.log(
  `Generated ${V10_PUBLIC_SEO_ROUTES.length} static SEO pre-rendered HTML pages (1 root + ${generatedSubRoutes} public routes).`
);
