import type { ISvgLayerInfo } from '@/types/animation';

const BLOCKED_TAGS = new Set(['script', 'iframe', 'object', 'embed', 'foreignobject', 'link']);
const DEFAULT_VIEW_BOX = '0 0 1280 720';
const SVG_NS = 'http://www.w3.org/2000/svg';

const FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${DEFAULT_VIEW_BOX}"><rect width="1280" height="720" fill="#0f172a"/><text x="640" y="360" text-anchor="middle" fill="#94a3b8" font-size="24">Empty SVG</text></svg>`;

const stripDangerousAttributes = (element: Element): void => {
  const attrs = Array.from(element.attributes);
  for (const attr of attrs) {
    const lowerName = attr.name.toLowerCase();
    const trimmedVal = attr.value.trim().toLowerCase();
    if (lowerName.startsWith('on')) {
      element.removeAttribute(attr.name);
      continue;
    }
    if (
      (lowerName === 'href' || lowerName === 'xlink:href' || lowerName === 'src') &&
      (trimmedVal.startsWith('javascript:') || trimmedVal.startsWith('data:text/html'))
    ) {
      element.removeAttribute(attr.name);
    }
  }
};

const cleanDomTree = (root: Element): void => {
  stripDangerousAttributes(root);
  const children = Array.from(root.children);
  for (const child of children) {
    if (BLOCKED_TAGS.has(child.tagName.toLowerCase())) {
      child.remove();
      continue;
    }
    cleanDomTree(child);
  }
};

const extractSvgSlice = (raw: string): string => {
  const match = raw.match(/<svg[\s\S]*<\/svg>/i);
  return match ? match[0] : raw.trim();
};

export const sanitizeSvgMarkup = (raw: string): string => {
  const candidate = extractSvgSlice(raw);
  if (!candidate) {
    return FALLBACK_SVG;
  }

  if (typeof DOMParser === 'undefined') {
    return candidate.replace(/<script[\s\S]*?<\/script>/gi, '');
  }

  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(candidate, 'image/svg+xml');
  const parserError = xmlDoc.querySelector('parsererror');
  let svgNode: Element | null = parserError ? null : xmlDoc.documentElement;

  if (!svgNode || svgNode.tagName.toLowerCase() !== 'svg') {
    const htmlDoc = parser.parseFromString(candidate, 'text/html');
    svgNode = htmlDoc.querySelector('svg');
  }

  if (!svgNode) {
    return FALLBACK_SVG;
  }

  cleanDomTree(svgNode);

  if (!svgNode.getAttribute('xmlns')) {
    svgNode.setAttribute('xmlns', SVG_NS);
  }
  if (!svgNode.getAttribute('viewBox')) {
    svgNode.setAttribute('viewBox', DEFAULT_VIEW_BOX);
  }

  return new XMLSerializer().serializeToString(svgNode);
};

export const extractSvgLayers = (svgMarkup: string): ISvgLayerInfo[] => {
  if (typeof DOMParser === 'undefined') {
    return [];
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitizeSvgMarkup(svgMarkup), 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg || svg.tagName.toLowerCase() !== 'svg') {
    return [];
  }

  const skipTags = new Set(['defs', 'style', 'title', 'desc', 'metadata']);
  const elements = Array.from(svg.children).filter(
    (el) => !skipTags.has(el.tagName.toLowerCase()),
  );

  return elements.map((el, index) => {
    const id = el.getAttribute('id') ?? '';
    const className = el.getAttribute('class') ?? '';
    const tag = el.tagName.toLowerCase();
    const label = id || className || `${tag} #${index + 1}`;
    const isHidden = el.getAttribute('data-layer-hidden') === 'true' || el.getAttribute('display') === 'none';

    return {
      index,
      id,
      tag,
      label,
      isHidden,
    };
  });
};

export const toggleSvgLayerVisibility = (svgMarkup: string, layerIndex: number): string => {
  if (typeof DOMParser === 'undefined') {
    return svgMarkup;
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitizeSvgMarkup(svgMarkup), 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg) {
    return svgMarkup;
  }

  const skipTags = new Set(['defs', 'style', 'title', 'desc', 'metadata']);
  const elements = Array.from(svg.children).filter(
    (el) => !skipTags.has(el.tagName.toLowerCase()),
  );
  const target = elements[layerIndex];
  if (!target) {
    return svgMarkup;
  }

  const isCurrentlyHidden =
    target.getAttribute('data-layer-hidden') === 'true' ||
    target.getAttribute('display') === 'none';

  if (isCurrentlyHidden) {
    target.removeAttribute('data-layer-hidden');
    if (target.getAttribute('display') === 'none') {
      target.removeAttribute('display');
    }
  } else {
    target.setAttribute('data-layer-hidden', 'true');
    target.setAttribute('display', 'none');
  }

  return new XMLSerializer().serializeToString(svg);
};

export const toSvgDataUrl = (svgMarkup: string): string => {
  const safeSvg = sanitizeSvgMarkup(svgMarkup);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`;
};
