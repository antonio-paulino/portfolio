/** How far in from the edge the glass is curved, as a share of its shorter side. */
const BEZEL = 0.24;

/**
 * The displacement map of a piece of glass, as an SVG data URI of its exact size: red says how
 * far a pixel moves across and green how far down, half of each meaning "not at all". The edge
 * runs through the whole range, and the flat middle is neutral.
 */
export function glassMap(width: number, height: number, radius: number): string {
  const bezel = Math.min(width, height) * BEZEL;
  const box = `width="${width}" height="${height}" rx="${radius}"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<defs>
<linearGradient id="x"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
<linearGradient id="y" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>
<filter id="b" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${bezel / 2}"/></filter>
</defs>
<rect width="${width}" height="${height}" fill="rgb(128,128,0)"/>
<rect ${box} fill="url(#x)"/>
<rect ${box} fill="url(#y)" style="mix-blend-mode:screen"/>
<rect x="${bezel}" y="${bezel}" width="${width - bezel * 2}" height="${height - bezel * 2}" rx="${Math.max(radius - bezel, 0)}" fill="rgb(128,128,0)" filter="url(#b)"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
