const MOBILE_UA_RE = /Android|iPhone|iPad|iPod/i;

export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (MOBILE_UA_RE.test(ua)) return true;
  // iPadOS reports as MacIntel but has touch points.
  return navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints) > 1;
}

export function extensionFromMime(mimeType, fallback = 'png') {
  const raw = String(mimeType || '').toLowerCase().split(';')[0].trim();
  if (raw === 'image/jpeg' || raw === 'image/jpg') return 'jpg';
  if (raw === 'image/png') return 'png';
  if (raw === 'image/webp') return 'webp';
  const ext = raw.split('/')[1];
  if (ext === 'jpeg') return 'jpg';
  return ext || fallback;
}

export function normalizeImageMime(mimeType, filename = '') {
  const raw = String(mimeType || '').toLowerCase().split(';')[0].trim();
  if (raw === 'image/png' || raw === 'image/jpeg' || raw === 'image/webp') return raw;
  const lower = String(filename || '').toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/png';
}

export function makeImageFile({ blob, filename, mimeType }) {
  const type = normalizeImageMime(mimeType || blob?.type, filename);
  const name = ensureFilenameExt(filename, type);
  return new File([blob], name, { type, lastModified: Date.now() });
}

export function ensureFilenameExt(filename, mimeType) {
  const ext = extensionFromMime(mimeType, 'png');
  const base = String(filename || 'image').trim() || 'image';
  if (/\.(png|jpe?g|webp)$/i.test(base)) {
    return base.replace(/\.(jpe?g)$/i, '.jpg');
  }
  return `${base}.${ext}`;
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read image'));
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read image'));
    reader.readAsDataURL(blob);
  });
}

export async function blobToPngBlob(blob) {
  // Ensure we have a real PNG blob when the source is another format but PNG is desired.
  if (blob && blob.type === 'image/png') return blob;
  const dataUrl = await blobToDataUrl(blob);
  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!pngBlob) throw new Error('PNG conversion failed');
  return pngBlob;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}

function openSavePreview({ dataUrl, filename, message }) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('save-image-preview-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'save-image-preview-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:9999',
    'background:rgba(16,11,45,0.96)',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'justify-content:flex-start',
    'padding:16px',
    'overflow:auto',
    '-webkit-overflow-scrolling:touch',
  ].join(';');

  const topBar = document.createElement('div');
  topBar.style.cssText = [
    'width:100%',
    'max-width:560px',
    'display:flex',
    'align-items:flex-start',
    'justify-content:space-between',
    'gap:12px',
    'margin-bottom:12px',
    'color:#fff8ea',
    'font-family:"Kantumruy Pro","Noto Sans SC",system-ui,sans-serif',
  ].join(';');

  const msg = document.createElement('p');
  msg.textContent = message || 'Press and hold the image to save';
  msg.style.cssText = [
    'margin:0',
    'font-size:16px',
    'line-height:1.5',
    'font-weight:600',
    'color:#f9d976',
    'flex:1',
  ].join(';');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.textContent = '×';
  closeBtn.style.cssText = [
    'flex:none',
    'width:44px',
    'height:44px',
    'border-radius:999px',
    'border:1px solid rgba(255,248,234,0.35)',
    'background:rgba(27,20,70,0.9)',
    'color:#fff8ea',
    'font-size:28px',
    'line-height:1',
    'cursor:pointer',
    'padding:0',
  ].join(';');

  const name = document.createElement('p');
  name.textContent = filename || '';
  name.style.cssText = [
    'margin:0 0 10px 0',
    'font-size:13px',
    'color:rgba(255,248,234,0.75)',
    'font-family:"Kantumruy Pro","Noto Sans SC",system-ui,sans-serif',
    'word-break:break-all',
    'text-align:center',
  ].join(';');

  const img = document.createElement('img');
  img.src = dataUrl;
  img.alt = filename || 'Image';
  img.style.cssText = [
    'display:block',
    'width:auto',
    'max-width:100%',
    'height:auto',
    'max-height:calc(100dvh - 140px)',
    'border-radius:12px',
    'box-shadow:0 8px 30px rgba(0,0,0,0.45)',
    'background:#fff',
    '-webkit-touch-callout:default',
    '-webkit-user-select:auto',
    'user-select:auto',
  ].join(';');
  // Important for iOS long-press save: do not prevent default touch behavior.
  img.draggable = false;

  const close = () => overlay.remove();
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  topBar.appendChild(msg);
  topBar.appendChild(closeBtn);
  overlay.appendChild(topBar);
  if (filename) overlay.appendChild(name);
  overlay.appendChild(img);
  document.body.appendChild(overlay);
}

/**
 * Save/share an image file.
 * IMPORTANT: pass a pre-built File (prepared before the tap) so navigator.share()
 * can be invoked directly in the user gesture on mobile.
 *
 * @param {Object} opts
 * @param {File}   opts.file - Ready-to-share File (real PNG/JPG with correct name/type)
 * @param {string} [opts.dataUrl] - Data URL for preview fallback (required for mobile preview fallback)
 * @param {string} [opts.filename] - Filename for download/preview
 * @param {string} [opts.previewMessage] - Translated "Press and hold..." message
 * @returns {Promise<{ok: boolean, method: 'shared'|'downloaded'|'preview'|'cancelled'}>}
 */
export async function saveImageFile({ file, dataUrl, filename, previewMessage }) {
  const name = filename || file?.name || 'image.png';

  // Mobile: prefer native share sheet with files (works in Safari; Telegram iOS may not support files).
  if (isMobileDevice()) {
    const canShareFiles =
      file &&
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] }) &&
      typeof navigator.share === 'function';

    if (canShareFiles) {
      try {
        // Call share() directly (no awaits before this in this branch).
        await navigator.share({ files: [file], title: name });
        return { ok: true, method: 'shared' };
      } catch (err) {
        // User cancelled share - not an error.
        if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError' && /cancel/i.test(err.message || ''))) {
          return { ok: true, method: 'cancelled' };
        }
        // Some browsers throw AbortError with code 20; treat any abort-like cancel as cancelled.
        const msg = String(err && err.message || '').toLowerCase();
        if (err && err.name === 'AbortError' || msg.includes('cancel') || msg.includes('abort')) {
          return { ok: true, method: 'cancelled' };
        }
        // If share failed for another reason, fall through to preview.
        console.warn('[saveImage] share failed, falling back to preview', err);
      }
    }

    // Fallback for Telegram in-app / browsers without file share: show a real <img> for long-press save.
    let previewSrc = dataUrl;
    if (!previewSrc && file) {
      try {
        previewSrc = await blobToDataUrl(file);
      } catch {
        // ignore
      }
    }
    if (previewSrc) {
      openSavePreview({ dataUrl: previewSrc, filename: name, message: previewMessage });
      return { ok: true, method: 'preview' };
    }
    // Last resort: try download.
    if (file) downloadBlob(file, name);
    return { ok: true, method: 'downloaded' };
  }

  // Desktop: normal download.
  if (file) {
    downloadBlob(file, name);
    return { ok: true, method: 'downloaded' };
  }
  if (dataUrl) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { ok: true, method: 'downloaded' };
  }
  throw new Error('No image to save');
}
