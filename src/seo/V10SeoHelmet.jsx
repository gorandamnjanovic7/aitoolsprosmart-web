import React from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ROBOTS_NOINDEX,
  SITE_NAME,
  resolveSeoForPath,
} from './v10SeoRegistry';

export { Helmet };

/**
 * Strict `noindex, nofollow, noarchive` guard for private, admin, login-only,
 * debug, and hidden vault routes.
 */
export function V10NoIndexHelmet({
  title = `Private Workspace | ${SITE_NAME}`,
  description = 'Authorized private workspace for Visionary Factory V10.',
  noReferrer = false,
}) {
  return (
    <Helmet>
      <html lang="en" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={ROBOTS_NOINDEX} />
      <meta name="googlebot" content={ROBOTS_NOINDEX} />
      {noReferrer && <meta name="referrer" content="no-referrer" />}
    </Helmet>
  );
}

/**
 * Reusable declarative SEO Helmet wired to the centralized v10SeoRegistry.
 * Emits unique title, meta description, robots, exact canonical URL,
 * OpenGraph, Twitter summary_large_image, and valid JSON-LD Schema.
 */
export function V10SeoHelmet({
  routeKey,
  titleOverride,
  descriptionOverride,
  noIndex = false,
  noReferrer = false,
  themeColor,
}) {
  const location = useLocation();
  const targetPath = routeKey || location.pathname || '/';
  const resolved = resolveSeoForPath(targetPath);

  if (noIndex || resolved.noIndex) {
    return (
      <V10NoIndexHelmet
        title={titleOverride || resolved.title}
        description={descriptionOverride || resolved.description}
        noReferrer={noReferrer}
      />
    );
  }

  const finalTitle = titleOverride || resolved.title;
  const finalDescription = descriptionOverride || resolved.description;
  const jsonLdString = JSON.stringify(resolved.jsonLd);

  return (
    <Helmet>
      <html lang="en" />
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      <meta name="robots" content={resolved.robots} />
      <meta name="googlebot" content={resolved.googlebot} />
      <meta name="thumbnail" content={resolved.imageUrl} />
      {themeColor && <meta name="theme-color" content={themeColor} />}
      <link rel="canonical" href={resolved.canonicalUrl} />

      <meta property="og:type" content={resolved.ogType} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:url" content={resolved.canonicalUrl} />
      <meta property="og:image" content={resolved.imageUrl} />
      <meta property="og:image:secure_url" content={resolved.imageUrl} />
      <meta property="og:image:type" content={resolved.imageType} />
      <meta property="og:image:width" content={resolved.imageWidth} />
      <meta property="og:image:height" content={resolved.imageHeight} />
      <meta property="og:image:alt" content={resolved.imageAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={resolved.imageUrl} />
      <meta name="twitter:image:alt" content={resolved.imageAlt} />

      <script type="application/ld+json">{jsonLdString}</script>
    </Helmet>
  );
}

/**
 * Route-aware baseline Helmet mounted once at Router root inside App.jsx.
 * Guarantees 100% coverage for EVERY route in App.jsx (public canonical,
 * public alias -> canonical, and strict noindex on every private/hidden route).
 */
export function V10RouteSeo() {
  const location = useLocation();
  return <V10SeoHelmet routeKey={location.pathname} />;
}

export default V10SeoHelmet;
