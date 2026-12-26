import type { StageBackgroundType } from '@/types/animation';
import { sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

const resolveStageBodyCss = (background: StageBackgroundType): string => {
  if (background === 'light-paper') {
    return 'background-color: #f8fafc;';
  }
  if (background === 'midnight') {
    return 'background-color: #05070b;';
  }
  if (background === 'checkerboard') {
    return [
      'background-color: #131823;',
      'background-image: linear-gradient(45deg, #1a2130 25%, transparent 25%),',
      '  linear-gradient(-45deg, #1a2130 25%, transparent 25%),',
      '  linear-gradient(45deg, transparent 75%, #1a2130 75%),',
      '  linear-gradient(-45deg, transparent 75%, #1a2130 75%);',
      'background-size: 24px 24px;',
      'background-position: 0 0, 0 12px, 12px -12px, -12px 0;',
    ].join('\n');
  }
  return [
    'background-color: #0b0e14;',
    'background-image: radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px);',
    'background-size: 20px 20px;',
  ].join('\n');
};

export const buildStageSrcdoc = (rawSvgMarkup: string, background: StageBackgroundType): string => {
  const safeSvg = sanitizeSvgMarkup(rawSvgMarkup);
  const bodyBgCss = resolveStageBodyCss(background);

  const controllerScript = `
    (function () {
      var isPlayingState = false;
      var currentRate = 1;

      function getRootSvg() {
        return document.querySelector('svg');
      }

      function getAllAnims() {
        return typeof document.getAnimations === 'function' ? document.getAnimations() : [];
      }

      function applyPlaybackState() {
        var anims = getAllAnims();
        for (var i = 0; i < anims.length; i += 1) {
          var anim = anims[i];
          anim.playbackRate = currentRate;
          if (isPlayingState) {
            anim.play();
          } else {
            anim.pause();
          }
        }
        var svg = getRootSvg();
        if (svg) {
          if (isPlayingState && typeof svg.unpauseAnimations === 'function') {
            svg.unpauseAnimations();
          } else if (!isPlayingState && typeof svg.pauseAnimations === 'function') {
            svg.pauseAnimations();
          }
        }
      }

      function seekToTime(timeMs) {
        var anims = getAllAnims();
        for (var i = 0; i < anims.length; i += 1) {
          var anim = anims[i];
          anim.playbackRate = currentRate;
          anim.currentTime = timeMs;
          if (!isPlayingState) {
            anim.pause();
          }
        }
        var svg = getRootSvg();
        if (svg && typeof svg.setCurrentTime === 'function') {
          if (typeof svg.pauseAnimations === 'function') {
            svg.pauseAnimations();
          }
          try {
            svg.setCurrentTime(timeMs / 1000);
          } catch (e) {
            // Ignore SMIL seek errors on unsupported roots
          }
          if (isPlayingState && typeof svg.unpauseAnimations === 'function') {
            svg.unpauseAnimations();
          }
        }
      }

      function bakeFrame(requestId, timeMs, targetWidth, targetHeight) {
        isPlayingState = false;
        seekToTime(timeMs);
        var liveSvg = document.querySelector('svg');
        if (!liveSvg) {
          window.parent.postMessage({ type: 'FRAME_CAPTURED', requestId: requestId, svgMarkup: '' }, '*');
          return;
        }

        var cloneSvg = liveSvg.cloneNode(true);
        var liveNodes = liveSvg.querySelectorAll('*');
        var cloneNodes = cloneSvg.querySelectorAll('*');
        var props = [
          'opacity',
          'transform',
          'transformOrigin',
          'transformBox',
          'strokeDashoffset',
          'strokeDasharray',
          'strokeLinecap',
          'strokeLinejoin',
          'strokeMiterlimit',
          'strokeOpacity',
          'fill',
          'fillOpacity',
          'stroke',
          'strokeWidth',
          'visibility',
          'filter',
          'clipPath',
          'mixBlendMode'
        ];
        var textProps = [
          'fontFamily',
          'fontSize',
          'fontWeight',
          'fontStyle',
          'letterSpacing',
          'textAnchor',
          'dominantBaseline'
        ];
        var skipTags = {
          style: true,
          defs: true,
          lineargradient: true,
          radialgradient: true,
          stop: true,
          pattern: true,
          marker: true,
          filter: true,
          clippath: true,
          mask: true,
          title: true,
          desc: true,
          metadata: true,
          animate: true,
          animatetransform: true,
          animatemotion: true,
          set: true
        };

        var count = Math.min(liveNodes.length, cloneNodes.length);
        for (var i = 0; i < count; i += 1) {
          var liveEl = liveNodes[i];
          var cloneEl = cloneNodes[i];
          var tag = liveEl.tagName.toLowerCase();
          if (skipTags[tag]) {
            continue;
          }
          var cs = window.getComputedStyle(liveEl);
          for (var p = 0; p < props.length; p += 1) {
            var prop = props[p];
            var val = cs[prop];
            if (val && val !== 'none' && val !== 'normal') {
              cloneEl.style[prop] = val;
            }
          }
          if (tag === 'text' || tag === 'tspan') {
            for (var t = 0; t < textProps.length; t += 1) {
              var tProp = textProps[t];
              var tVal = cs[tProp];
              if (tVal && tVal !== 'none' && tVal !== 'normal') {
                cloneEl.style[tProp] = tVal;
              }
            }
          }
          if (cs.opacity === '0') {
            cloneEl.style.opacity = '0';
          }
        }

        var styleTags = cloneSvg.querySelectorAll('style');
        for (var s = 0; s < styleTags.length; s += 1) {
          styleTags[s].remove();
        }

        cloneSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        cloneSvg.setAttribute('width', String(targetWidth));
        cloneSvg.setAttribute('height', String(targetHeight));

        var serialized = new XMLSerializer().serializeToString(cloneSvg);
        window.parent.postMessage({
          type: 'FRAME_CAPTURED',
          requestId: requestId,
          svgMarkup: serialized
        }, '*');
      }

      window.addEventListener('message', function (event) {
        var data = event.data;
        if (!data || typeof data !== 'object') {
          return;
        }
        if (data.type === 'PLAY') {
          isPlayingState = true;
          if (typeof data.rate === 'number') {
            currentRate = data.rate;
          }
          applyPlaybackState();
        } else if (data.type === 'PAUSE') {
          isPlayingState = false;
          applyPlaybackState();
        } else if (data.type === 'SET_RATE') {
          if (typeof data.rate === 'number') {
            currentRate = data.rate;
            applyPlaybackState();
          }
        } else if (data.type === 'SEEK') {
          if (typeof data.timeMs === 'number') {
            seekToTime(data.timeMs);
          }
        } else if (data.type === 'CAPTURE_FRAME') {
          bakeFrame(data.requestId, Number(data.timeMs || 0), Number(data.width || 1280), Number(data.height || 720));
        }
      });

      window.addEventListener('load', function () {
        applyPlaybackState();
        window.parent.postMessage({ type: 'STAGE_READY' }, '*');
      });
    })();
  `;

  return [
    '<!doctype html>',
    '<html>',
    '<head>',
    '<meta charset="utf-8" />',
    '<style>',
    'html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; display: flex; align-items: center; justify-content: center; }',
    `body { ${bodyBgCss} }`,
    'svg { width: 100%; height: 100%; max-width: 100%; max-height: 100%; display: block; }',
    '</style>',
    '</head>',
    '<body>',
    safeSvg,
    `<script>${controllerScript}${'<'}/script>`,
    '</body>',
    '</html>',
  ].join('\n');
};
