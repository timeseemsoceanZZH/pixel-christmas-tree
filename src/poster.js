import {
  isPublicHttpsUrl,
  renderQrToSvgString,
  downloadHighResQrPng,
} from './ui/qrShare.js';

const params = new URLSearchParams(window.location.search);
const defaultAppUrl = new URL('./index.html', window.location.href)
  .toString()
  .replace(/index\.html$/, '');

const inUrl = document.getElementById('inUrl');
const inTitle = document.getElementById('inTitle');
const inSub = document.getElementById('inSub');
const inNote = document.getElementById('inNote');

const outTitle = document.getElementById('outTitle');
const outSub = document.getElementById('outSub');
const outNote = document.getElementById('outNote');
const outUrl = document.getElementById('outUrl');
const qrMount = document.getElementById('qrMount');
const urlNote = document.getElementById('urlNote');
const sheet = document.getElementById('sheet');

const btnNight = document.getElementById('btnNight');
const btnLight = document.getElementById('btnLight');
const btnPrint = document.getElementById('btnPrint');
const btnPng = document.getElementById('btnPng');
const btnBack = document.getElementById('btnBack');

inUrl.value = params.get('url') || defaultAppUrl;
if (params.get('title')) inTitle.value = params.get('title');
if (params.get('sub')) inSub.value = params.get('sub');

async function renderPoster() {
  const url = inUrl.value.trim() || defaultAppUrl;
  outTitle.textContent = inTitle.value.trim() || 'Merry Christmas';
  outSub.textContent = inSub.value.trim();
  outNote.textContent = inNote.value.trim();
  outUrl.textContent = url;

  const isPublic = isPublicHttpsUrl(url);
  urlNote.className = `editor-note${isPublic ? ' ok' : ''}`;
  urlNote.innerHTML = isPublic
    ? '✅ 公网 HTTPS 链接已就绪：打印到 A4 纸后，微信或手机扫码即可秒开！'
    : '⚠️ 当前仍是本地预览地址。正式打印前请先把 <code>dist/</code> 部署到 Cloudflare Pages / GitHub Pages / Vercel，再粘贴公网 <code>https://...</code> 链接。';

  qrMount.innerHTML = await renderQrToSvgString(url, {
    margin: 1,
    dark: '#141b3d',
    light: '#ffffff',
  });
}

[inUrl, inTitle, inSub, inNote].forEach((el) => el.addEventListener('input', renderPoster));

btnNight.addEventListener('click', () => {
  sheet.className = 'a4-sheet theme-night';
  btnNight.classList.add('active');
  btnLight.classList.remove('active');
});

btnLight.addEventListener('click', () => {
  sheet.className = 'a4-sheet theme-light';
  btnLight.classList.add('active');
  btnNight.classList.remove('active');
});

btnPrint.addEventListener('click', () => window.print());
btnPng.addEventListener('click', () =>
  downloadHighResQrPng(inUrl.value.trim() || defaultAppUrl, 'pixel-christmas-a4-qr.png')
);
btnBack.addEventListener('click', () => {
  window.location.href = './index.html';
});

renderPoster();
