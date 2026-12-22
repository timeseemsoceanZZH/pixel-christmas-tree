import QRCode from 'qrcode';

export function buildShareUrl(baseUrl, options = {}) {
  const cleanBase = (baseUrl || window.location.origin + window.location.pathname).trim();
  let url;
  try {
    url = new URL(cleanBase);
  } catch {
    return cleanBase;
  }
  url.search = '';
  if (options.title) url.searchParams.set('title', options.title.trim());
  if (options.sub) url.searchParams.set('sub', options.sub.trim());
  return url.toString();
}

export function isPublicHttpsUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.toLowerCase();
    const isLocal =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.endsWith('.local');
    return u.protocol === 'https:' && !isLocal;
  } catch {
    return false;
  }
}

export async function renderQrToCanvas(canvas, text, opts = {}) {
  await QRCode.toCanvas(canvas, text || 'https://example.com', {
    width: opts.width || 220,
    margin: opts.margin ?? 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: opts.dark || '#141b3d',
      light: opts.light || '#ffffff',
    },
  });
}

export async function renderQrToSvgString(text, opts = {}) {
  return QRCode.toString(text || 'https://example.com', {
    type: 'svg',
    margin: opts.margin ?? 1,
    errorCorrectionLevel: 'H',
    color: {
      dark: opts.dark || '#141b3d',
      light: opts.light || '#ffffff',
    },
  });
}

export async function downloadHighResQrPng(text, filename = 'pixel-christmas-qr.png') {
  const dataUrl = await QRCode.toDataURL(text, {
    width: 1200,
    margin: 4,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#141b3d',
      light: '#ffffff',
    },
  });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function buildPosterPageUrl(options = {}) {
  const posterUrl = new URL('./poster.html', window.location.href);
  if (options.targetUrl) posterUrl.searchParams.set('url', options.targetUrl);
  if (options.title) posterUrl.searchParams.set('title', options.title);
  if (options.sub) posterUrl.searchParams.set('sub', options.sub);
  return posterUrl.toString();
}
