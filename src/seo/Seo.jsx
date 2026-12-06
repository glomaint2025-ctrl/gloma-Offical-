import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_OG_IMAGE, SITE_NAME, absUrl, findRoute, schemaGraphFor } from './site.js';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

// Keeps <head> in sync with the current route during client-side navigation.
// The first load already has the right tags baked in by scripts/prerender-seo.mjs;
// this covers every navigation after that.
export default function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const route = findRoute(pathname);
    if (!route) {
      setMeta('name', 'robots', 'noindex, follow');
      return;
    }
    const url = absUrl(route.path);
    const image = route.image || DEFAULT_OG_IMAGE;

    document.title = route.title;
    setMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');
    setMeta('name', 'description', route.description);
    setCanonical(url);

    setMeta('property', 'og:type', route.ogType || 'website');
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:title', route.title);
    setMeta('property', 'og:description', route.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', route.title);
    setMeta('name', 'twitter:description', route.description);
    setMeta('name', 'twitter:image', image);

    let ld = document.getElementById('ld-json');
    if (!ld) {
      ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.id = 'ld-json';
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify(schemaGraphFor(route));
  }, [pathname]);

  return null;
}
