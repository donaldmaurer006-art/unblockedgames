/**
 * Safely parses the src attribute out of a stored <iframe> HTML string.
 * Allows relative paths (e.g. "/games/grid-viper.html") and http(s) URLs.
 */
export function extractIframeSrc(iframeHtml) {
  const trimmed = String(iframeHtml || '').trim();
  const match = trimmed.match(/src\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
  const candidate = match ? (match[1] || match[2] || match[3] || '').trim() : trimmed;

  if (!candidate) return null;
  if (candidate.startsWith('/') && !candidate.startsWith('//')) {
    return candidate;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function buildIframeSnippet(src, title) {
  const safeTitle = String(title || '').replace(/"/g, '&quot;');
  const safeSrc = String(src || '').replace(/"/g, '&quot;');
  return `<iframe src="${safeSrc}" title="${safeTitle}" loading="lazy" allowfullscreen></iframe>`;
}
