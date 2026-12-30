import type { ISvgLayerInfo } from '@/types/animation';

const BLOCKED_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'foreignobject',
  'link',
  'meta',
  'base',
]);
const DEFAULT_VIEW_BOX = '0 0 1280 720';
const SVG_NS = 'http://www.w3.org/2000/svg';
export const MAX_SVG_BYTES = 1024 * 1024;
export const MAX_UPLOADED_SVG_BYTES = MAX_SVG_BYTES;

const utf8Encoder = new TextEncoder();

export const getUtf8ByteLength = (text: string): number => {
  return utf8Encoder.encode(text).byteLength;
};

export const assertSvgWithinLimit = (svgMarkup: string, label = 'SVG'): void => {
  if (getUtf8ByteLength(svgMarkup) > MAX_SVG_BYTES) {
    throw new Error(`${label} 超过 1 MB 限制，请精简矢量元素后再试。`);
  }
};

const FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${DEFAULT_VIEW_BOX}"><rect width="1280" height="720" fill="#0f172a"/><text x="640" y="360" text-anchor="middle" fill="#94a3b8" font-size="24">Empty SVG</text></svg>`;

const sanitizeCssText = (css: string): string => {
  return css
    .replace(/@import[\s\S]*?(?:;|$)/gi, '')
    .replace(/expression\s*\((?:[^()]*|\([^()]*\))*\)/gi, 'none')
    .replace(/-moz-binding\s*:[^;]+;?/gi, '')
    .replace(/javascript\s*:[^;}"']*/gi, 'none')
    .replace(/url\(\s*(['"]?)(?!#)(?:[^)"']+)\1\s*\)/gi, 'none');
};

const isDangerousUri = (value: string): boolean => {
  const lower = value.trim().toLowerCase();
  return (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html') ||
    lower.startsWith('data:image/svg+xml')
  );
};

const isDangerousAnimationTarget = (attrName: string): boolean => {
  const lower = attrName.trim().toLowerCase();
  return lower === 'href' || lower === 'xlink:href' || lower === 'src' || lower.startsWith('on');
};

const stripDangerousAttributes = (element: Element): void => {
  const tagName = element.tagName.toLowerCase();
  const attrs = Array.from(element.attributes);
  for (const attr of attrs) {
    const lowerName = attr.name.toLowerCase();
    const trimmedVal = attr.value.trim();
    if (lowerName.startsWith('on')) {
      element.removeAttribute(attr.name);
      continue;
    }
    if (lowerName === 'style') {
      element.setAttribute(attr.name, sanitizeCssText(attr.value));
      continue;
    }
    if (
      (lowerName === 'href' ||
        lowerName === 'xlink:href' ||
        lowerName === 'src' ||
        lowerName === 'action' ||
        lowerName === 'formaction') &&
      isDangerousUri(trimmedVal)
    ) {
      element.removeAttribute(attr.name);
      continue;
    }
    if (
      tagName === 'use' &&
      (lowerName === 'href' || lowerName === 'xlink:href') &&
      !trimmedVal.startsWith('#')
    ) {
      element.removeAttribute(attr.name);
    }
  }
};

const cleanDomTree = (root: Element): void => {
  stripDangerousAttributes(root);
  const children = Array.from(root.children);
  for (const child of children) {
    const tag = child.tagName.toLowerCase();
    if (BLOCKED_TAGS.has(tag)) {
      child.remove();
      continue;
    }
    if (tag === 'animate' || tag === 'set') {
      const targetAttr = child.getAttribute('attributeName') ?? '';
      if (isDangerousAnimationTarget(targetAttr)) {
        child.remove();
        continue;
      }
    }
    if (tag === 'style') {
      child.textContent = sanitizeCssText(child.textContent ?? '');
    }
    cleanDomTree(child);
  }
};

const extractSvgSlice = (raw: string): string => {
  const match = raw.match(/<svg[\s\S]*<\/svg>/i);
  return match ? match[0] : raw.trim();
};

const BLOCKED_TAGS_PATTERN = Array.from(BLOCKED_TAGS).join('|');

const sanitizeSvgMarkupFallback = (candidate: string): string => {
  let cleaned = candidate
    .replace(new RegExp(`<(${BLOCKED_TAGS_PATTERN})\\b[^>]*>[\\s\\S]*?<\\/\\1>`, 'gi'), '')
    .replace(new RegExp(`<(${BLOCKED_TAGS_PATTERN})\\b[^>]*\\/?>`, 'gi'), '')
    .replace(
      /<(animate|set)\b[^>]*\battributeName\s*=\s*(?:"\s*(?:href|xlink:href|src|on[a-z]*)\s*"|'\s*(?:href|xlink:href|src|on[a-z]*)\s*'|[^\s>]*?(?:href|src|on[a-z]*))[^>]*>(?:[\s\S]*?<\/\1>)?/gi,
      '',
    )
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s+(?:xlink:)?(?:href|src|action|formaction)\s*=\s*(?:"\s*(?:javascript:|vbscript:|data:text\/html|data:image\/svg\+xml)[^"]*"|'\s*(?:javascript:|vbscript:|data:text\/html|data:image\/svg\+xml)[^']*')/gi,
      '',
    )
    .replace(
      /(<use\b[^>]*?)\s+(?:xlink:)?href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*'|[^"'#\s>][^\s>]*)/gi,
      '$1',
    )
    .replace(
      /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi,
      (_all, open: string, body: string, close: string) =>
        `${open}${sanitizeCssText(body)}${close}`,
    )
    .replace(
      /(\sstyle\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi,
      (_all, prefix: string, dq: string | undefined, sq: string | undefined) =>
        `${prefix}"${sanitizeCssText(dq ?? sq ?? '').replace(/"/g, '&quot;')}"`,
    );

  if (!/<svg\b/i.test(cleaned)) {
    return FALLBACK_SVG;
  }

  cleaned = cleaned.replace(/<svg\b([^>]*)>/i, (fullMatch, attrs: string) => {
    let nextAttrs = attrs;
    if (!/\bxmlns\s*=/i.test(nextAttrs)) {
      nextAttrs += ` xmlns="${SVG_NS}"`;
    }
    if (!/\bviewBox\s*=/i.test(nextAttrs)) {
      nextAttrs += ` viewBox="${DEFAULT_VIEW_BOX}"`;
    }
    return nextAttrs === attrs ? fullMatch : `<svg${nextAttrs}>`;
  });

  return cleaned;
};

export const validateUploadedSvgFile = (
  file: { name: string; size: number },
  content: string,
): { ok: true; svg: string } | { ok: false; error: string } => {
  if (file.size <= 0) {
    return { ok: false, error: `文件「${file.name}」为空，请选择有效的 SVG 文件。` };
  }
  if (file.size > MAX_UPLOADED_SVG_BYTES || getUtf8ByteLength(content) > MAX_SVG_BYTES) {
    return { ok: false, error: `文件「${file.name}」超过 1 MB 限制，请压缩后再上传。` };
  }
  if (!/<svg\b[\s\S]*<\/svg>/i.test(content)) {
    return { ok: false, error: `文件「${file.name}」不包含有效的 <svg> 标签。` };
  }
  const sanitized = sanitizeSvgMarkup(content);
  if (getUtf8ByteLength(sanitized) > MAX_SVG_BYTES) {
    return { ok: false, error: `文件「${file.name}」超过 1 MB 限制，请压缩后再上传。` };
  }
  return { ok: true, svg: sanitized };
};

export const sanitizeSvgMarkup = (raw: string): string => {
  const candidate = extractSvgSlice(raw);
  if (!candidate) {
    return FALLBACK_SVG;
  }

  if (typeof DOMParser === 'undefined') {
    return sanitizeSvgMarkupFallback(candidate);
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
  const elements = Array.from(svg.children).filter((el) => !skipTags.has(el.tagName.toLowerCase()));

  return elements.map((el, index) => {
    const id = el.getAttribute('id') ?? '';
    const className = el.getAttribute('class') ?? '';
    const tag = el.tagName.toLowerCase();
    const label = id || className || `${tag} #${index + 1}`;
    const isHidden =
      el.getAttribute('data-layer-hidden') === 'true' || el.getAttribute('display') === 'none';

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
  const elements = Array.from(svg.children).filter((el) => !skipTags.has(el.tagName.toLowerCase()));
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
