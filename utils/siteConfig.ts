import siteConfig from '../siteConfig.json';

export { siteConfig };

export function formatSiteText(text: string): string {
  return text
    .replace(/\{\{BRAND_NAME\}\}/g, siteConfig.brandName)
    .replace(/\{\{BASE_URL\}\}/g, siteConfig.baseUrl)
    .replace(/\{\{SUPPORT_EMAIL\}\}/g, siteConfig.supportEmail)
    .replace(/\{\{AUTHOR_NAME\}\}/g, siteConfig.authorName)
    .replace(/\{\{TAGLINE\}\}/g, siteConfig.tagline);
}

export function absoluteUrl(routePath: string): string {
  const base = siteConfig.baseUrl.replace(/\/+$/, '');
  const cleanPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  return `${base}${cleanPath}`;
}
