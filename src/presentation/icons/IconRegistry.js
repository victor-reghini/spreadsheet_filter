const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Minimal geometric SVG icon definitions (24x24 viewBox, stroke-based).
 * Every UI icon is rendered as crisp inline SVG without external icon fonts or emojis.
 */
const ICON_PATHS = Object.freeze({
  spreadsheet: [
    { tag: 'rect', attrs: { x: '3', y: '3', width: '18', height: '18', rx: '3' } },
    { tag: 'line', attrs: { x1: '3', y1: '9', x2: '21', y2: '9' } },
    { tag: 'line', attrs: { x1: '3', y1: '15', x2: '21', y2: '15' } },
    { tag: 'line', attrs: { x1: '9', y1: '9', x2: '9', y2: '21' } },
  ],
  upload: [
    { tag: 'path', attrs: { d: 'M12 16V4' } },
    { tag: 'path', attrs: { d: 'M7 9l5-5 5 5' } },
    { tag: 'path', attrs: { d: 'M20 16.5v2a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-2' } },
  ],
  fileSpreadsheet: [
    { tag: 'path', attrs: { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' } },
    { tag: 'polyline', attrs: { points: '14 2 14 8 20 8' } },
    { tag: 'path', attrs: { d: 'M8 13h8' } },
    { tag: 'path', attrs: { d: 'M8 17h8' } },
    { tag: 'path', attrs: { d: 'M11 10v9' } },
  ],
  download: [
    { tag: 'path', attrs: { d: 'M12 3v12' } },
    { tag: 'path', attrs: { d: 'M7 10l5 5 5-5' } },
    { tag: 'path', attrs: { d: 'M20 16.5v2a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-2' } },
  ],
  layers: [
    { tag: 'polygon', attrs: { points: '12 2 2 7 12 12 22 7 12 2' } },
    { tag: 'polyline', attrs: { points: '2 12 12 17 22 12' } },
    { tag: 'polyline', attrs: { points: '2 17 12 22 22 17' } },
  ],
  sun: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '4' } },
    { tag: 'line', attrs: { x1: '12', y1: '2', x2: '12', y2: '4.5' } },
    { tag: 'line', attrs: { x1: '12', y1: '19.5', x2: '12', y2: '22' } },
    { tag: 'line', attrs: { x1: '4.93', y1: '4.93', x2: '6.7', y2: '6.7' } },
    { tag: 'line', attrs: { x1: '17.3', y1: '17.3', x2: '19.07', y2: '19.07' } },
    { tag: 'line', attrs: { x1: '2', y1: '12', x2: '4.5', y2: '12' } },
    { tag: 'line', attrs: { x1: '19.5', y1: '12', x2: '22', y2: '12' } },
    { tag: 'line', attrs: { x1: '4.93', y1: '19.07', x2: '6.7', y2: '17.3' } },
    { tag: 'line', attrs: { x1: '17.3', y1: '6.7', x2: '19.07', y2: '4.93' } },
  ],
  moon: [
    { tag: 'path', attrs: { d: 'M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z' } },
  ],
  plus: [
    { tag: 'line', attrs: { x1: '12', y1: '5', x2: '12', y2: '19' } },
    { tag: 'line', attrs: { x1: '5', y1: '12', x2: '19', y2: '12' } },
  ],
  checkAll: [
    { tag: 'polyline', attrs: { points: '3 13 7.5 17.5 18 7' } },
    { tag: 'polyline', attrs: { points: '12 17.5 14 19.5 22 10.5' } },
  ],
  trash: [
    { tag: 'polyline', attrs: { points: '3 6 5 6 21 6' } },
    { tag: 'path', attrs: { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' } },
    { tag: 'path', attrs: { d: 'M10 11v6' } },
    { tag: 'path', attrs: { d: 'M14 11v6' } },
    { tag: 'path', attrs: { d: 'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2' } },
  ],
  gripVertical: [
    { tag: 'circle', attrs: { cx: '9', cy: '6', r: '1.2', fill: 'currentColor', stroke: 'none' } },
    { tag: 'circle', attrs: { cx: '15', cy: '6', r: '1.2', fill: 'currentColor', stroke: 'none' } },
    { tag: 'circle', attrs: { cx: '9', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' } },
    { tag: 'circle', attrs: { cx: '15', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' } },
    { tag: 'circle', attrs: { cx: '9', cy: '18', r: '1.2', fill: 'currentColor', stroke: 'none' } },
    { tag: 'circle', attrs: { cx: '15', cy: '18', r: '1.2', fill: 'currentColor', stroke: 'none' } },
  ],
  close: [
    { tag: 'line', attrs: { x1: '18', y1: '6', x2: '6', y2: '18' } },
    { tag: 'line', attrs: { x1: '6', y1: '6', x2: '18', y2: '18' } },
  ],
  table: [
    { tag: 'rect', attrs: { x: '3', y: '4', width: '18', height: '16', rx: '2' } },
    { tag: 'line', attrs: { x1: '3', y1: '10', x2: '21', y2: '10' } },
    { tag: 'line', attrs: { x1: '9', y1: '10', x2: '9', y2: '20' } },
    { tag: 'line', attrs: { x1: '15', y1: '10', x2: '15', y2: '20' } },
  ],
  columns: [
    { tag: 'rect', attrs: { x: '3', y: '4', width: '18', height: '16', rx: '2' } },
    { tag: 'line', attrs: { x1: '9', y1: '4', x2: '9', y2: '20' } },
    { tag: 'line', attrs: { x1: '15', y1: '4', x2: '15', y2: '20' } },
  ],
  alertCircle: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
    { tag: 'line', attrs: { x1: '12', y1: '8', x2: '12', y2: '12.5' } },
    { tag: 'circle', attrs: { cx: '12', cy: '16', r: '1', fill: 'currentColor', stroke: 'none' } },
  ],
  loader: [
    { tag: 'path', attrs: { d: 'M12 2v4' } },
    { tag: 'path', attrs: { d: 'M12 18v4' } },
    { tag: 'path', attrs: { d: 'M4.93 4.93l2.83 2.83' } },
    { tag: 'path', attrs: { d: 'M16.24 16.24l2.83 2.83' } },
    { tag: 'path', attrs: { d: 'M2 12h4' } },
    { tag: 'path', attrs: { d: 'M18 12h4' } },
    { tag: 'path', attrs: { d: 'M4.93 19.07l2.83-2.83' } },
    { tag: 'path', attrs: { d: 'M16.24 7.76l2.83-2.83' } },
  ],
  chevronUp: [
    { tag: 'polyline', attrs: { points: '18 15 12 9 6 15' } },
  ],
  chevronDown: [
    { tag: 'polyline', attrs: { points: '6 9 12 15 18 9' } },
  ],
});

/**
 * Creates an accessible, crisp inline SVG icon element.
 * @param {keyof typeof ICON_PATHS} name
 * @param {object} [options]
 * @param {number} [options.size=18]
 * @param {string} [options.className='']
 * @returns {SVGSVGElement}
 */
export function createIcon(name, { size = 18, className = '' } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.85');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('icon');
  if (className) {
    for (const token of className.split(/\s+/).filter(Boolean)) {
      svg.classList.add(token);
    }
  }

  const shapes = ICON_PATHS[name] || [];
  for (const shape of shapes) {
    const el = document.createElementNS(SVG_NS, shape.tag);
    for (const [key, value] of Object.entries(shape.attrs)) {
      el.setAttribute(key, String(value));
    }
    svg.appendChild(el);
  }

  return svg;
}
