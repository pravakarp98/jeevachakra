'use client';

import React from 'react';
import { Download } from 'lucide-react';

interface ChartExportProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  filename: string;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Resolves `var(--...)` references in SVG fill/stroke attributes and font-family
 * against live computed styles so exported SVG/PNG files look crisp standalone
 * in both light and dark modes.
 */
function buildStandaloneSvg(svg: SVGSVGElement): { clone: SVGSVGElement; isDark: boolean } {
  const isDark = document.documentElement.classList.contains('dark');
  const rootStyle = getComputedStyle(document.documentElement);
  const resolveVars = (raw: string): string =>
    raw.replace(/var\((--[a-z0-9-]+)(?:,\s*([^)]+))?\)/gi, (_m, name: string, fallback?: string) => {
      const val = rootStyle.getPropertyValue(name).trim();
      return val || fallback || '';
    });

  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const elements = [clone, ...Array.from(clone.querySelectorAll('*'))];
  for (const el of elements) {
    for (const attr of ['fill', 'stroke', 'font-family']) {
      const val = el.getAttribute(attr);
      if (val && val.includes('var(')) {
        const resolved = resolveVars(val);
        if (resolved) el.setAttribute(attr, resolved);
      }
    }
  }
  return { clone, isDark };
}

export function ChartExportButtons({ containerRef, filename }: ChartExportProps) {
  const getSvg = () => containerRef.current?.querySelector('svg') ?? null;

  const handleSvg = () => {
    const svg = getSvg();
    if (!svg) return;
    const { clone } = buildStandaloneSvg(svg);
    const serialized = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, `${filename}.svg`);
  };

  const handlePng = () => {
    const svg = getSvg();
    if (!svg) return;
    const vb = svg.viewBox.baseVal;
    const width = vb && vb.width ? vb.width : 500;
    const height = vb && vb.height ? vb.height : 500;
    const scale = 2.4;

    const { clone, isDark } = buildStandaloneSvg(svg);
    clone.setAttribute('width', String(width * scale));
    clone.setAttribute('height', String(height * scale));
    const serialized = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = isDark ? '#0d1016' : '#faf8f4';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) downloadBlob(pngBlob, `${filename}.png`);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  return (
    <div className="inline-flex items-center gap-1 print-hide">
      <button
        type="button"
        onClick={handlePng}
        title="Download chart as PNG"
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#e6e0d5] bg-[#faf8f4] hover:bg-[#f5efe4] text-[10.5px] font-medium text-[#58524a] transition-colors cursor-pointer"
      >
        <Download className="w-3 h-3" />
        <span>PNG</span>
      </button>
      <button
        type="button"
        onClick={handleSvg}
        title="Download chart as SVG"
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#e6e0d5] bg-[#faf8f4] hover:bg-[#f5efe4] text-[10.5px] font-medium text-[#58524a] transition-colors cursor-pointer"
      >
        <span>SVG</span>
      </button>
    </div>
  );
}
