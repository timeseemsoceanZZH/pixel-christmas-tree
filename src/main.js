import { PixelChristmasWorld } from './pixel/PixelWorld.js';
import { ChiptuneAudio } from './audio/chiptuneAudio.js';
import {
  buildShareUrl,
  isPublicHttpsUrl,
  renderQrToCanvas,
  downloadHighResQrPng,
  buildPosterPageUrl,
} from './ui/qrShare.js';

const params = new URLSearchParams(window.location.search);
const customTitle = (params.get('title') || 'Merry Christmas').trim().slice(0, 32);
const customSub = (params.get('sub') || '').trim().slice(0, 40);

const canvas = document.getElementById('pixelCanvas');
const introOverlay = document.getElementById('introOverlay');
const introTitle = document.getElementById('introTitle');
const introSub = document.getElementById('introSub');
const btnStart = document.getElementById('btnStart');

const sceneBanner = document.getElementById('sceneBanner');
const bannerTitle = document.getElementById('bannerTitle');
const bannerSub = document.getElementById('bannerSub');
const btnAudio = document.getElementById('btnAudio');
const btnOpenQr = document.getElementById('btnOpenQr');
const toast = document.getElementById('toast');

// QR modal elements
const qrModal = document.getElementById('qrModal');
const btnCloseQr = document.getElementById('btnCloseQr');
const qrHttpsWarning = document.getElementById('qrHttpsWarning');
const qrUrlInput = document.getElementById('qrUrlInput');
const qrTitleInput = document.getElementById('qrTitleInput');
const qrSubInput = document.getElementById('qrSubInput');
const qrCanvas = document.getElementById('qrCanvas');
const qrResolvedUrl = document.getElementById('qrResolvedUrl');
const btnOpenPoster = document.getElementById('btnOpenPoster');
const btnDownloadQr = document.getElementById('btnDownloadQr');
const btnCopyUrl = document.getElementById('btnCopyUrl');

introTitle.textContent = customTitle;
bannerTitle.textContent = customTitle;
if (customSub) {
  introSub.textContent = customSub;
  bannerSub.textContent = customSub;
  introSub.classList.remove('hidden');
  bannerSub.classList.remove('hidden');
}
qrTitleInput.value = customTitle;
qrSubInput.value = customSub;

const audio = new ChiptuneAudio();
let toastTimer = null;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

const world = new PixelChristmasWorld(canvas, {
  onSfx(kind) {
    audio.playSfx(kind);
  },
  onPanComplete() {
    sceneBanner.classList.remove('hidden');
    requestAnimationFrame(() => sceneBanner.classList.add('visible'));
  },
});

btnAudio.classList.add('muted');

btnStart.addEventListener('click', () => {
  audio.start();
  btnAudio.classList.remove('muted');
  introOverlay.classList.add('fade-out');
  setTimeout(() => introOverlay.classList.add('hidden'), 900);
  world.startExperience();
});

btnAudio.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.classList.toggle('muted', !on);
  showToast(on ? '♪ 8-bit 圣诞音乐已开启' : '已静音');
});

// ==================== QR & A4 Poster Modal ====================
async function refreshQr() {
  const baseUrl = qrUrlInput.value.trim() || window.location.origin + window.location.pathname;
  const fullUrl = buildShareUrl(baseUrl, {
    title: qrTitleInput.value.trim() !== 'Merry Christmas' ? qrTitleInput.value.trim() : '',
    sub: qrSubInput.value.trim(),
  });
  qrResolvedUrl.textContent = fullUrl;
  qrHttpsWarning.classList.toggle('hidden', isPublicHttpsUrl(fullUrl));
  await renderQrToCanvas(qrCanvas, fullUrl, { width: 210, margin: 2 });
  return fullUrl;
}

btnOpenQr.addEventListener('click', () => {
  if (!qrUrlInput.value) {
    qrUrlInput.value = window.location.origin + window.location.pathname;
  }
  qrModal.classList.remove('hidden');
  refreshQr();
});

btnCloseQr.addEventListener('click', () => qrModal.classList.add('hidden'));
qrModal.addEventListener('click', (e) => {
  if (e.target === qrModal) qrModal.classList.add('hidden');
});

[qrUrlInput, qrTitleInput, qrSubInput].forEach((el) => {
  el.addEventListener('input', refreshQr);
});

btnDownloadQr.addEventListener('click', async () => {
  const url = await refreshQr();
  await downloadHighResQrPng(url, 'pixel-christmas-qr.png');
  showToast('已下载 1200×1200 高清二维码');
});

btnCopyUrl.addEventListener('click', async () => {
  const url = await refreshQr();
  try {
    await navigator.clipboard.writeText(url);
    showToast('分享链接已复制');
  } catch {
    showToast('请手动复制右侧链接');
  }
});

btnOpenPoster.addEventListener('click', async () => {
  const url = await refreshQr();
  const posterUrl = buildPosterPageUrl({
    targetUrl: url,
    title: qrTitleInput.value.trim() || 'Merry Christmas',
    sub: qrSubInput.value.trim() || '送给你的像素圣诞树',
  });
  window.open(posterUrl, '_blank', 'noopener');
});
