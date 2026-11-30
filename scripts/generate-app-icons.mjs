// Renders the app icon, splash mark, Android foreground, and favicon from one
// drawing, so every asset stays consistent. Run: node scripts/generate-app-icons.mjs
import sharp from 'sharp';

const BACKGROUND = ['#2f7a50', '#143d2a'];

// A field notebook pocket with a sprig growing out of it, on a 1024 canvas.
const mark = `
  <g>
    <path d="M506 585 C 502 500, 512 420, 540 340" fill="none" stroke="#cfe8b8" stroke-width="30" stroke-linecap="round"/>
    <path d="M542 352 C 548 236, 640 160, 790 158 C 792 300, 700 382, 542 352 Z" fill="#a9d77f"/>
    <path d="M560 338 C 620 290, 680 244, 742 204" fill="none" stroke="#4f8a45" stroke-width="14" stroke-linecap="round"/>
    <path d="M512 468 C 414 490, 318 428, 292 308 C 414 282, 510 352, 512 468 Z" fill="#d5ecbc"/>
    <path d="M494 450 C 446 418, 398 382, 348 346" fill="none" stroke="#5c9650" stroke-width="12" stroke-linecap="round"/>
  </g>
  <path d="M236 548 H 788 V 696 C 788 792, 668 866, 512 888 C 356 866, 236 792, 236 696 Z" fill="#f5f1df"/>
  <path d="M236 548 H 788" stroke="#d9d0ae" stroke-width="22" stroke-linecap="round"/>
  <path d="M286 604 V 692 C 286 760, 380 816, 512 838 C 644 816, 738 760, 738 692 V 604" fill="none" stroke="#b9ab7c" stroke-width="11" stroke-dasharray="26 24" stroke-linecap="round"/>
`;

const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${body}</svg>`);
const gradient = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${BACKGROUND[0]}"/><stop offset="1" stop-color="${BACKGROUND[1]}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#bg)"/>`;
const scaled = (factor) => `<g transform="translate(${512 * (1 - factor)} ${(512 * (1 - factor)).toFixed(1)}) scale(${factor})">${mark}</g>`;

// App Store icons must be opaque squares; iOS applies the rounded mask.
await sharp(svg(gradient + mark)).flatten({ background: BACKGROUND[1] }).removeAlpha().png().toFile('assets/icon.png');
// Splash: a rounded tile on the light splash background.
await sharp(svg(`<clipPath id="tile"><rect width="1024" height="1024" rx="230"/></clipPath><g clip-path="url(#tile)">${gradient}${mark}</g>`)).png().toFile('assets/splash.png');
// Android adaptive foreground: keep the drawing inside the central safe zone.
await sharp(svg(scaled(0.74))).png().toFile('assets/adaptive-icon.png');
await sharp(svg(gradient + mark)).resize(48, 48).png().toFile('assets/favicon.png');
console.log('icons written');
