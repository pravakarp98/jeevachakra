'use client';

import React, { useMemo } from 'react';
import {
  NORTH_HOUSE_POLYGONS,
  NORTH_PAD,
  NORTH_RASHI_LABEL_POS,
  NORTH_SIZE,
  layoutNorthHouseItems,
  resolveCircularAngles,
} from '@/lib/chart-layout';
import {
  NAKSHATRAS,
  PLANET_META,
  RASHIS,
  getPlanetColor,
  getPlanetTextColorVar,
} from '@/lib/celestial-data';
import {
  ChartPlacement,
  ChartStyle,
  ColorMode,
  DivisionalChart,
  PlanetId,
} from '@/lib/types';

interface KundliChartProps {
  chart: DivisionalChart;
  style: ChartStyle;
  colorMode: ColorMode;
  compact?: boolean;
  hoveredPlanet?: PlanetId | null;
  selectedPlanet?: PlanetId | null;
  onHoverPlanet?: (id: PlanetId | null) => void;
  onSelectPlanet?: (id: PlanetId) => void;
}

function getBadgeText(p: ChartPlacement): string {
  // Keep codes crisp & short so zero overlap ever happens inside triangular houses
  return p.code;
}

function renderPlanetBadgeSvg(
  p: ChartPlacement,
  x: number,
  y: number,
  w: number,
  h: number,
  fontSize: number,
  orbRadius: number,
  colorMode: ColorMode,
  isHighlighted: boolean,
  isDimmed: boolean,
  onHover?: (id: PlanetId | null) => void,
  onSelect?: (id: PlanetId) => void,
) {
  const fillOrb = getPlanetColor(p.id, colorMode);
  const ink = getPlanetTextColorVar(p.id, colorMode);
  const ringColor = PLANET_META[p.id].astroRingColor;
  const label = getBadgeText(p);

  const rx = h / 2;
  const orbCx = x - w / 2 + orbRadius + 4;
  const textX = orbCx + orbRadius + 2.5 + (w - (orbRadius * 2 + 7.5)) / 2;
  const showDot = w >= 28;
  const hasRetro = p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu';

  return (
    <g
      key={p.id}
      style={{
        cursor: onSelect ? 'pointer' : 'default',
        opacity: isDimmed ? 0.25 : 1,
        transition: 'opacity 180ms ease, transform 180ms ease',
      }}
      onMouseEnter={() => onHover?.(p.id)}
      onMouseLeave={() => onHover?.(null)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(p.id);
      }}
    >
      <title>
        {`${PLANET_META[p.id].name} · ${RASHIS[p.rashi].english} (${RASHIS[p.rashi].sanskrit}) ${p.degreeInRashi.toFixed(2)}°${p.isRetrograde ? ' · Retrograde' : ''}${p.isCombust ? ' · Combust' : ''}`}
      </title>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={rx}
        fill={isHighlighted ? 'var(--chart-badge-active)' : 'var(--chart-badge-bg)'}
        fillOpacity={isHighlighted ? 0.98 : 0.94}
        stroke={isHighlighted ? 'var(--chart-badge-stroke-active)' : ink}
        strokeOpacity={isHighlighted ? 0.95 : 0.32}
        strokeWidth={isHighlighted ? 1.4 : 0.85}
      />
      {showDot && (
        <>
          {p.id === 'Sun' && colorMode === 'astronomical' && (
            <circle cx={orbCx} cy={y} r={orbRadius + 1.4} fill="#F59E0B" fillOpacity="0.28" />
          )}
          {p.id === 'Saturn' && (
            <ellipse
              cx={orbCx}
              cy={y}
              rx={orbRadius + 2}
              ry={orbRadius * 0.42}
              transform={`rotate(-22 ${orbCx} ${y})`}
              fill="none"
              stroke={colorMode === 'astronomical' ? '#AD966E' : '#4C64A8'}
              strokeWidth="0.9"
            />
          )}
          <circle
            cx={orbCx}
            cy={y}
            r={orbRadius}
            fill={fillOrb}
            stroke={ringColor ?? 'var(--chart-badge-orb-stroke)'}
            strokeOpacity={p.id === 'Sun' && colorMode === 'astronomical' ? 0.7 : 0.28}
            strokeWidth={0.65}
          />
        </>
      )}
      <text
        x={showDot ? textX : x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fill={ink}
        fontSize={fontSize}
        fontWeight={p.id === 'Lagna' ? 700 : 600}
        fontFamily="var(--font-inter), Inter, system-ui, sans-serif"
        letterSpacing="-0.02em"
      >
        {label}
        {hasRetro ? (
          <tspan fontSize={fontSize * 0.72} dy={-fontSize * 0.22} fill="var(--chart-retro-ink)">
            *
          </tspan>
        ) : p.isCombust ? (
          <tspan fontSize={fontSize * 0.72} dy={-fontSize * 0.22} fill="var(--chart-combust-ink)">
            °
          </tspan>
        ) : null}
      </text>
    </g>
  );
}

/** North Indian Diamond Chart (guaranteed anti-overlap geometry for all 12 houses) */
function NorthIndianChart({
  chart,
  colorMode,
  compact,
  hoveredPlanet,
  selectedPlanet,
  onHoverPlanet,
  onSelectPlanet,
}: Omit<KundliChartProps, 'style'>) {
  const byHouse = useMemo(() => {
    const map: Record<number, ChartPlacement[]> = {};
    for (let h = 1; h <= 12; h++) map[h] = [];
    for (const p of chart.placements) {
      map[p.house]?.push(p);
    }
    return map;
  }, [chart]);

  const activePlanet = hoveredPlanet ?? selectedPlanet ?? null;
  const L = NORTH_PAD;
  const R = NORTH_SIZE - NORTH_PAD;
  const T = NORTH_PAD;
  const B = NORTH_SIZE - NORTH_PAD;
  const M = NORTH_SIZE / 2;

  return (
    <svg
      viewBox={`0 0 ${NORTH_SIZE} ${NORTH_SIZE}`}
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`${chart.meta.title} in North Indian Diamond style`}
    >
      {/* Subtle warm ivory / midnight card background */}
      <rect
        x={L}
        y={T}
        width={R - L}
        height={B - T}
        rx="12"
        fill="var(--chart-bg)"
        stroke="var(--chart-line-cell)"
        strokeWidth="1.5"
      />

      {/* Soft highlight on 1st House (Lagna) */}
      <polygon
        points={NORTH_HOUSE_POLYGONS[1].map((pt) => `${pt.x},${pt.y}`).join(' ')}
        fill="var(--chart-lagna-fill)"
        fillOpacity="0.72"
      />

      {/* House diagonal & diamond sacred lines */}
      <line x1={L} y1={T} x2={R} y2={B} stroke="var(--chart-line)" strokeWidth="1.2" />
      <line x1={R} y1={T} x2={L} y2={B} stroke="var(--chart-line)" strokeWidth="1.2" />
      <polygon
        points={`${M},${T} ${R},${M} ${M},${B} ${L},${M}`}
        fill="none"
        stroke="var(--chart-diamond)"
        strokeWidth="1.35"
      />

      {/* Rashi numbers (1-12) tucked cleanly in each house's reserved corner */}
      {Array.from({ length: 12 }, (_, idx) => {
        const house = idx + 1;
        const rashiNum = ((chart.lagnaRashi + idx) % 12) + 1;
        const pos = NORTH_RASHI_LABEL_POS[house];
        return (
          <text
            key={`rn-${house}`}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={house === 1 ? 'var(--chart-rashi-lagna)' : 'var(--chart-rashi-ink)'}
            fontSize={compact ? 11 : 12}
            fontWeight={house === 1 ? 700 : 500}
            className="tabular-nums"
          >
            {rashiNum}
          </text>
        );
      })}

      {/* Collision-free planet badges in all 12 houses */}
      {Array.from({ length: 12 }, (_, idx) => {
        const house = idx + 1;
        const list = byHouse[house];
        if (!list.length) return null;
        const slots = layoutNorthHouseItems(house, list.length, compact);
        return list.map((p, i) => {
          const s = slots[i];
          const isHighlighted = activePlanet === p.id;
          const isDimmed = activePlanet !== null && activePlanet !== p.id;
          return renderPlanetBadgeSvg(
            p,
            s.x,
            s.y,
            s.w,
            s.h,
            s.fontSize,
            s.orbRadius,
            colorMode,
            isHighlighted,
            isDimmed,
            onHoverPlanet,
            onSelectPlanet,
          );
        });
      })}
    </svg>
  );
}

/** South Indian 4×4 Fixed-Sign Box Chart */
const SOUTH_GRID_POS: Array<{ rashi: number; row: number; col: number }> = [
  { rashi: 11, row: 0, col: 0 }, // Pisces
  { rashi: 0, row: 0, col: 1 }, // Aries
  { rashi: 1, row: 0, col: 2 }, // Taurus
  { rashi: 2, row: 0, col: 3 }, // Gemini
  { rashi: 3, row: 1, col: 3 }, // Cancer
  { rashi: 4, row: 2, col: 3 }, // Leo
  { rashi: 5, row: 3, col: 3 }, // Virgo
  { rashi: 6, row: 3, col: 2 }, // Libra
  { rashi: 7, row: 3, col: 1 }, // Scorpio
  { rashi: 8, row: 3, col: 0 }, // Sagittarius
  { rashi: 9, row: 2, col: 0 }, // Capricorn
  { rashi: 10, row: 1, col: 0 }, // Aquarius
];

function SouthIndianChart({
  chart,
  colorMode,
  compact,
  hoveredPlanet,
  selectedPlanet,
  onHoverPlanet,
  onSelectPlanet,
}: Omit<KundliChartProps, 'style'>) {
  const byRashi = useMemo(() => {
    const map: Record<number, ChartPlacement[]> = {};
    for (let r = 0; r < 12; r++) map[r] = [];
    for (const p of chart.placements) {
      map[p.rashi]?.push(p);
    }
    return map;
  }, [chart]);

  const activePlanet = hoveredPlanet ?? selectedPlanet ?? null;
  const pad = 16;
  const cell = 112; // 4 * 112 + 32 = 480

  return (
    <svg
      viewBox="0 0 480 480"
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`${chart.meta.title} in South Indian Box style`}
    >
      <rect
        x={pad}
        y={pad}
        width={cell * 4}
        height={cell * 4}
        rx="12"
        fill="var(--chart-bg)"
        stroke="var(--chart-line-outer)"
        strokeWidth="1.5"
      />

      {/* Center open panel */}
      <rect
        x={pad + cell}
        y={pad + cell}
        width={cell * 2}
        height={cell * 2}
        fill="var(--chart-panel)"
        stroke="var(--chart-panel-stroke)"
        strokeWidth="1"
      />
      <text
        x="240"
        y="214"
        textAnchor="middle"
        fill="var(--chart-accent-ink)"
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.16em"
      >
        {chart.meta.id.toUpperCase()}
      </text>
      <text
        x="240"
        y="242"
        textAnchor="middle"
        fill="var(--chart-title-ink)"
        fontSize={compact ? 17 : 20}
        fontWeight="600"
        fontFamily="var(--font-cormorant), Georgia, serif"
      >
        {chart.meta.sanskrit}
      </text>
      <text
        x="240"
        y="268"
        textAnchor="middle"
        fill="var(--chart-sub-ink)"
        fontSize="11.5"
      >
        {RASHIS[chart.lagnaRashi].english} Lagna
      </text>

      {SOUTH_GRID_POS.map(({ rashi, row, col }) => {
        const x0 = pad + col * cell;
        const y0 = pad + row * cell;
        const isLagna = rashi === chart.lagnaRashi;
        const houseNum = ((rashi - chart.lagnaRashi + 12) % 12) + 1;
        const list = byRashi[rashi];

        const cols = list.length <= 2 ? 1 : 2;
        const rows = Math.ceil(list.length / cols);
        const bw = list.length <= 2 ? 56 : list.length <= 6 ? 48 : 44;
        const bh = list.length <= 4 ? 22 : list.length <= 6 ? 19 : 16;
        const gX = 4;
        const gY = list.length <= 4 ? 5 : 4;
        const fSize = list.length <= 4 ? 12 : list.length <= 6 ? 10.6 : 9.5;
        const orbR = list.length <= 4 ? 4.8 : list.length <= 6 ? 3.8 : 3.2;

        const blockH = rows * bh + (rows - 1) * gY;
        const innerTop = y0 + 23;
        const innerH = cell - 27;
        const startY = innerTop + (innerH - blockH) / 2 + bh / 2;

        return (
          <g key={`south-${rashi}`}>
            <rect
              x={x0}
              y={y0}
              width={cell}
              height={cell}
              fill={isLagna ? 'var(--chart-lagna-fill)' : 'transparent'}
              fillOpacity="0.72"
              stroke="var(--chart-line-cell)"
              strokeWidth="1"
            />
            {isLagna && (
              <path
                d={`M ${x0 + 1} ${y0 + 14} L ${x0 + 14} ${y0 + 1} M ${x0 + 1} ${y0 + 10} L ${x0 + 10} ${y0 + 1}`}
                stroke="var(--chart-accent-ink)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            )}
            <text
              x={x0 + (isLagna ? 19 : 8)}
              y={y0 + 14}
              fill={isLagna ? 'var(--chart-rashi-lagna)' : 'var(--chart-rashi-south)'}
              fontSize="10.5"
              fontWeight={isLagna ? 700 : 500}
            >
              {RASHIS[rashi].short}
            </text>
            <text
              x={x0 + cell - 8}
              y={y0 + 14}
              textAnchor="end"
              fill="var(--chart-house-muted)"
              fontSize="10"
              className="tabular-nums"
            >
              H{houseNum}
            </text>
            {list.map((p, i) => {
              const r = Math.floor(i / cols);
              const c = i % cols;
              const inRow = r === rows - 1 ? list.length - r * cols : cols;
              const rowW = inRow * bw + (inRow - 1) * gX;
              const px = x0 + cell / 2 - rowW / 2 + c * (bw + gX) + bw / 2;
              const py = startY + r * (bh + gY);
              return renderPlanetBadgeSvg(
                p,
                px,
                py,
                bw,
                bh,
                fSize,
                orbR,
                colorMode,
                activePlanet === p.id,
                activePlanet !== null && activePlanet !== p.id,
                onHoverPlanet,
                onSelectPlanet,
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** East Indian (Bengali / Odia) 3×3 Fixed-Sign Chart */
const EAST_CELLS: Array<{
  rashi: number;
  poly: string;
  labelX: number;
  labelY: number;
  cx: number;
  cy: number;
  maxW: number;
}> = [
  // Top row: Taurus(1) left-split, Aries(0) center, Pisces(11) right-split
  { rashi: 0, poly: '166,18 314,18 314,166 166,166', labelX: 240, labelY: 36, cx: 240, cy: 102, maxW: 132 },
  { rashi: 1, poly: '18,18 166,18 166,166', labelX: 120, labelY: 36, cx: 118, cy: 76, maxW: 84 },
  { rashi: 2, poly: '18,18 166,166 18,166', labelX: 40, labelY: 152, cx: 64, cy: 118, maxW: 80 },
  // Left center: Cancer(3)
  { rashi: 3, poly: '18,166 166,166 166,314 18,314', labelX: 92, labelY: 184, cx: 92, cy: 250, maxW: 132 },
  // Bottom-left split: Leo(4), Virgo(5)
  { rashi: 4, poly: '18,314 166,314 18,462', labelX: 44, labelY: 332, cx: 66, cy: 366, maxW: 80 },
  { rashi: 5, poly: '166,314 166,462 18,462', labelX: 120, labelY: 446, cx: 118, cy: 406, maxW: 84 },
  // Bottom center: Libra(6)
  { rashi: 6, poly: '166,314 314,314 314,462 166,462', labelX: 240, labelY: 446, cx: 240, cy: 382, maxW: 132 },
  // Bottom-right split: Scorpio(7), Sagittarius(8)
  { rashi: 7, poly: '314,314 462,462 314,462', labelX: 358, labelY: 446, cx: 362, cy: 406, maxW: 84 },
  { rashi: 8, poly: '314,314 462,314 462,462', labelX: 434, labelY: 332, cx: 414, cy: 366, maxW: 80 },
  // Right center: Capricorn(9)
  { rashi: 9, poly: '314,166 462,166 462,314 314,314', labelX: 388, labelY: 184, cx: 388, cy: 250, maxW: 132 },
  // Top-right split: Aquarius(10), Pisces(11)
  { rashi: 10, poly: '462,18 462,166 314,166', labelX: 434, labelY: 152, cx: 414, cy: 118, maxW: 80 },
  { rashi: 11, poly: '314,18 462,18 314,166', labelX: 358, labelY: 36, cx: 362, cy: 76, maxW: 84 },
];

function EastIndianChart({
  chart,
  colorMode,
  compact,
  hoveredPlanet,
  selectedPlanet,
  onHoverPlanet,
  onSelectPlanet,
}: Omit<KundliChartProps, 'style'>) {
  const byRashi = useMemo(() => {
    const map: Record<number, ChartPlacement[]> = {};
    for (let r = 0; r < 12; r++) map[r] = [];
    for (const p of chart.placements) map[p.rashi]?.push(p);
    return map;
  }, [chart]);
  const activePlanet = hoveredPlanet ?? selectedPlanet ?? null;

  return (
    <svg
      viewBox="0 0 480 480"
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`${chart.meta.title} in East Indian style`}
    >
      <rect x="18" y="18" width="444" height="444" rx="12" fill="var(--chart-bg)" stroke="var(--chart-line-outer)" strokeWidth="1.5" />
      <rect x="166" y="166" width="148" height="148" fill="var(--chart-panel)" stroke="var(--chart-panel-stroke)" strokeWidth="1" />
      <text x="240" y="226" textAnchor="middle" fill="var(--chart-accent-ink)" fontSize="11" fontWeight="600" letterSpacing="0.16em">
        {chart.meta.id.toUpperCase()}
      </text>
      <text x="240" y="250" textAnchor="middle" fill="var(--chart-title-ink)" fontSize={compact ? 16 : 19} fontWeight="600" fontFamily="var(--font-cormorant), Georgia, serif">
        {chart.meta.sanskrit}
      </text>
      <text x="240" y="272" textAnchor="middle" fill="var(--chart-sub-ink)" fontSize="10.5">
        East Indian
      </text>

      {EAST_CELLS.map((cell) => {
        const isLagna = cell.rashi === chart.lagnaRashi;
        const list = byRashi[cell.rashi];
        const isTri = cell.maxW < 100;
        const cols = isTri ? (list.length <= 2 ? 1 : 2) : list.length <= 2 ? 1 : 2;
        const bw = isTri ? (list.length <= 3 ? 38 : 32) : list.length <= 4 ? 50 : 44;
        const bh = list.length <= 3 ? 20 : list.length <= 6 ? 16.5 : 14.5;
        const gX = 3.5;
        const gY = 3.5;
        const fSize = isTri ? (list.length <= 3 ? 10 : 8.8) : list.length <= 4 ? 11.5 : 10;
        const orbR = isTri ? 3.2 : 4.2;
        const rows = Math.ceil(list.length / cols);
        const blockH = rows * bh + (rows - 1) * gY;
        const startY = cell.cy - blockH / 2 + bh / 2;

        return (
          <g key={`east-${cell.rashi}`}>
            <polygon
              points={cell.poly}
              fill={isLagna ? 'var(--chart-lagna-fill)' : 'transparent'}
              fillOpacity="0.72"
              stroke="var(--chart-line)"
              strokeWidth="1.15"
            />
            <text
              x={cell.labelX}
              y={cell.labelY}
              textAnchor="middle"
              dominantBaseline="central"
              fill={isLagna ? 'var(--chart-rashi-lagna)' : 'var(--chart-rashi-east)'}
              fontSize="10"
              fontWeight={isLagna ? 700 : 500}
            >
              {RASHIS[cell.rashi].short}
            </text>
            {list.map((p, i) => {
              const r = Math.floor(i / cols);
              const c = i % cols;
              const inRow = r === rows - 1 ? list.length - r * cols : cols;
              const rowW = inRow * bw + (inRow - 1) * gX;
              const px = cell.cx - rowW / 2 + c * (bw + gX) + bw / 2;
              const py = startY + r * (bh + gY);
              return renderPlanetBadgeSvg(
                p,
                px,
                py,
                bw,
                bh,
                fSize,
                orbR,
                colorMode,
                activePlanet === p.id,
                activePlanet !== null && activePlanet !== p.id,
                onHoverPlanet,
                onSelectPlanet,
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Circular Sidereal Sky Wheel showing all 12 Rashis, real-color spectral Yogatara
 * star markers for all 27 Nakshatras, and collision-free angular-separated planets.
 */
function SkyWheelChart({
  chart,
  colorMode,
  hoveredPlanet,
  selectedPlanet,
  onHoverPlanet,
  onSelectPlanet,
}: Omit<KundliChartProps, 'style' | 'compact'>) {
  const cx = 270;
  const cy = 270;
  const rOuter = 224;
  const rSignInner = 188;
  const rNakInner = 166;
  const rPlanetTick = 160;
  const rPlanetLabel = 126;
  const rCore = 86;

  // Use exact sidereal longitudes for D1/Chandra/Surya/Bhava, and divisional sign-projected
  // longitudes (`rashi * 30 + degreeInRashi`) for D9 and all other divisional charts so
  // every divisional Sky Wheel accurately matches its chart placements!
  const isDirectLongitudeChart =
    chart.meta.id === 'D1' || chart.meta.id === 'Chandra' || chart.meta.id === 'Surya';

  const getPlotLon = (p: ChartPlacement): number => {
    if (isDirectLongitudeChart) return p.siderealLongitude;
    return p.rashi * 30 + p.degreeInRashi;
  };

  const lagnaObj = chart.placements.find((p) => p.id === 'Lagna');
  const zeroOffsetDeg =
    chart.meta.id === 'D1' && lagnaObj
      ? lagnaObj.siderealLongitude
      : chart.meta.id === 'Chandra' || chart.meta.id === 'Surya'
        ? chart.lagnaRashi * 30 +
          ((lagnaObj?.siderealLongitude ?? 0) % 30)
        : chart.lagnaRashi * 30 +
          (((lagnaObj?.siderealLongitude ?? 0) * chart.meta.division) % 30);

  const polar = (r: number, deg: number) => {
    const rad = ((180 - (deg - zeroOffsetDeg)) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const bodies = chart.placements.filter((p) => p.id !== 'Lagna');
  const displayAngles = useMemo(() => {
    const raw = bodies.map((b) =>
      isDirectLongitudeChart ? b.siderealLongitude : b.rashi * 30 + b.degreeInRashi,
    );
    return resolveCircularAngles(raw, 18, 120);
  }, [bodies, isDirectLongitudeChart]);

  const activePlanet = hoveredPlanet ?? selectedPlanet ?? null;

  return (
    <svg
      viewBox="0 0 540 540"
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`${chart.meta.title} as Circular Sidereal Sky Wheel`}
    >
      <circle cx={cx} cy={cy} r={rOuter} fill="var(--chart-bg)" stroke="var(--chart-line)" strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r={rSignInner} fill="var(--chart-ring-alt)" stroke="var(--chart-line-cell)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={rNakInner} fill="var(--chart-ring-core)" stroke="var(--chart-line-soft)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={rCore} fill="var(--chart-panel)" stroke="var(--chart-line-soft)" strokeWidth="1" />

      {/* 12 Sidereal Rashi sectors */}
      {RASHIS.map((rashi) => {
        const sDeg = rashi.index * 30;
        const p1 = polar(rOuter, sDeg);
        const p2 = polar(rSignInner, sDeg);
        const mid = polar((rOuter + rSignInner) / 2, sDeg + 15);
        return (
          <g key={`wheel-r-${rashi.index}`}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--chart-line-outer)" strokeWidth="1" />
            <text
              x={mid.x}
              y={mid.y - 4.5}
              textAnchor="middle"
              dominantBaseline="central"
              fill={rashi.hexColor}
              fontSize="13.5"
              fontWeight="600"
            >
              {rashi.glyph}
            </text>
            <text
              x={mid.x}
              y={mid.y + 8.5}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--chart-sub-ink)"
              fontSize="8.2"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              {rashi.short.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* 27 Nakshatra segments with real-color Yogatara star dots */}
      {NAKSHATRAS.map((nak) => {
        const p1 = polar(rSignInner, nak.startDeg);
        const p2 = polar(rNakInner, nak.startDeg);
        const starPos = polar((rSignInner + rNakInner) / 2, nak.startDeg + 360 / 54);
        return (
          <g key={`wheel-n-${nak.index}`}>
            <title>{`${nak.name} · Yogatara: ${nak.yogatara} (${nak.spectralClass}, ${nak.starColorName})`}</title>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--chart-line-nak)" strokeWidth="0.7" />
            <circle cx={starPos.x} cy={starPos.y} r="4.6" fill={nak.starHex} fillOpacity="0.28" />
            <circle
              cx={starPos.x}
              cy={starPos.y}
              r="2.6"
              fill={nak.starHex}
              stroke={nak.starBadgeInk}
              strokeWidth="0.65"
            />
          </g>
        );
      })}

      {/* Horizon ASC-DSC dashed axis with external non-overlapping ASC pill */}
      <line
        x1={cx - rOuter}
        y1={cy}
        x2={cx + rOuter}
        y2={cy}
        stroke="var(--chart-accent-ink)"
        strokeWidth="1"
        strokeDasharray="4 4"
        strokeOpacity="0.45"
      />
      <rect
        x={cx - rOuter - 38}
        y={cy - 10}
        width="36"
        height="20"
        rx="10"
        fill="var(--chart-asc-bg)"
        stroke="var(--chart-accent-ink)"
        strokeWidth="1.1"
      />
      <text
        x={cx - rOuter - 20}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--chart-asc-ink)"
        fontSize="9.8"
        fontWeight="700"
      >
        ASC
      </text>
      <circle cx={cx - rOuter} cy={cy} r="3" fill="var(--chart-accent-ink)" />

      {/* Center observatory label */}
      <text x={cx} y={cy - 20} textAnchor="middle" fill="var(--chart-accent-ink)" fontSize="9.5" fontWeight="600" letterSpacing="0.16em">
        {chart.meta.id.toUpperCase()} · {RASHIS[chart.lagnaRashi].short.toUpperCase()}
      </text>
      <text x={cx} y={cy + 4} textAnchor="middle" fill="var(--chart-title-ink)" fontSize="19" fontWeight="600" fontFamily="var(--font-cormorant), Georgia, serif">
        {chart.meta.sanskrit}
      </text>
      <text x={cx} y={cy + 24} textAnchor="middle" fill="var(--chart-sub-ink)" fontSize="9.8">
        27 Yogatara Stars
      </text>

      {/* Planets with exact tick + anti-overlap leader line + badge */}
      {bodies.map((p, idx) => {
        const plotLon = getPlotLon(p);
        const truePt = polar(rPlanetTick, plotLon);
        const tickInner = polar(rPlanetTick - 8, plotLon);
        const lblPt = polar(rPlanetLabel, displayAngles[idx]);
        const ink = getPlanetTextColorVar(p.id, colorMode);
        const isHighlighted = activePlanet === p.id;
        const isDimmed = activePlanet !== null && activePlanet !== p.id;

        return (
          <g key={`wp-${p.id}`} style={{ opacity: isDimmed ? 0.25 : 1, transition: 'opacity 180ms ease' }}>
            <circle cx={truePt.x} cy={truePt.y} r="2.3" fill={ink} />
            <line
              x1={tickInner.x}
              y1={tickInner.y}
              x2={lblPt.x}
              y2={lblPt.y}
              stroke={isHighlighted ? 'var(--chart-accent-ink)' : ink}
              strokeWidth={isHighlighted ? 1.2 : 0.75}
              strokeOpacity="0.45"
            />
            {renderPlanetBadgeSvg(
              p,
              lblPt.x,
              lblPt.y,
              36,
              18,
              9.8,
              3.6,
              colorMode,
              isHighlighted,
              false,
              onHoverPlanet,
              onSelectPlanet,
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function KundliChart(props: KundliChartProps) {
  if (props.style === 'south') return <SouthIndianChart {...props} />;
  if (props.style === 'east') return <EastIndianChart {...props} />;
  if (props.style === 'wheel') return <SkyWheelChart {...props} />;
  return <NorthIndianChart {...props} />;
}
