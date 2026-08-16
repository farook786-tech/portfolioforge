import JSZip from 'jszip';
import fileSaver from 'file-saver';
const saveAs = fileSaver.saveAs || fileSaver;
import { generatePortfolioHtml } from './htmlGenerator.js';

export function slugify(text) {
  return String(text || 'portfolio')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Normalizes external URLs (LinkedIn, GitHub, Personal Website, Projects).
 * - Trims whitespace
 * - Strips accidental surrounding and trailing punctuation artifacts (e.g., ')', ']', '}', ',', '.', ';')
 * - Preserves existing http:// and https:// protocols
 * - Prepends https:// when protocol is omitted
 * - Preserves the exact username and path without modification
 * - Returns an empty string when the input is empty or invalid
 */
export function normalizeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';

  let url = rawUrl.trim();
  if (!url) return '';

  // Remove accidental surrounding/leading characters like (, [, {, <, ', ", `
  url = url.replace(/^[([{'"`<]+/, '').trim();

  // Remove accidental trailing punctuation artifacts like ), ], }, >, ,, ., ;, :, |, ', ", `
  // Preserves valid URL path characters including letters, digits, underscores, hyphens, and slashes
  url = url.replace(/[)\]}'"`>,.;:|]+$/, '').trim();

  if (!url) return '';

  // Block javascript: or purely relative/empty links
  if (/^javascript:/i.test(url) || url === '#' || url === '/' || /^mailto:/i.test(url)) {
    return '';
  }

  // Preserve existing http:// or https:// unchanged
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  // Handle protocol-relative URLs
  if (/^\/\//.test(url)) {
    return `https:${url}`;
  }

  // Prepend https://
  return `https://${url}`;
}

/**
 * Packages standalone HTML and a README into a ZIP file for download.
 */
export async function downloadPortfolioZip(portfolioData, theme) {
  const zip = new JSZip();
  const htmlContent = generatePortfolioHtml(portfolioData, theme);
  const slug = slugify(portfolioData.name || 'portfolio');

  zip.file('index.html', htmlContent);
  zip.file('README.md', `# ${portfolioData.name || 'Professional'} Portfolio\n\nBuilt with PortfolioForge.\nTo publish online, simply upload index.html to GitHub Pages, Netlify, Vercel, or any static web host.`);

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `${slug}-portfolio.zip`);
}

/**
 * Downloads single standalone HTML file.
 */
export function downloadPortfolioHtmlFile(portfolioData, theme) {
  const htmlContent = generatePortfolioHtml(portfolioData, theme);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const slug = slugify(portfolioData.name || 'portfolio');
  saveAs(blob, `${slug}-portfolio.html`);
}
