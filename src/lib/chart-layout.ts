export interface Point {
  x: number;
  y: number;
}

export interface PlacedItem {
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  orbRadius: number;
}

export const NORTH_SIZE = 480;
export const NORTH_PAD = 18;
const L = NORTH_PAD; // 18
const R = NORTH_SIZE - NORTH_PAD; // 462
const T = NORTH_PAD; // 18
const B = NORTH_SIZE - NORTH_PAD; // 462
const M = NORTH_SIZE / 2; // 240
const Q1 = (L + M) / 2; // 129
const Q3 = (M + R) / 2; // 351

export const NORTH_HOUSE_POLYGONS: Record<number, Point[]> = {
  1: [{ x: M, y: T }, { x: Q3, y: Q1 }, { x: M, y: M }, { x: Q1, y: Q1 }],
  2: [{ x: L, y: T }, { x: M, y: T }, { x: Q1, y: Q1 }],
  3: [{ x: L, y: T }, { x: Q1, y: Q1 }, { x: L, y: M }],
  4: [{ x: L, y: M }, { x: Q1, y: Q1 }, { x: M, y: M }, { x: Q1, y: Q3 }],
  5: [{ x: L, y: M }, { x: Q1, y: Q3 }, { x: L, y: B }],
  6: [{ x: L, y: B }, { x: Q1, y: Q3 }, { x: M, y: B }],
  7: [{ x: M, y: M }, { x: Q3, y: Q3 }, { x: M, y: B }, { x: Q1, y: Q3 }],
  8: [{ x: M, y: B }, { x: Q3, y: Q3 }, { x: R, y: B }],
  9: [{ x: R, y: M }, { x: Q3, y: Q3 }, { x: R, y: B }],
  10: [{ x: M, y: M }, { x: Q3, y: Q1 }, { x: R, y: M }, { x: Q3, y: Q3 }],
  11: [{ x: R, y: T }, { x: Q3, y: Q1 }, { x: R, y: M }],
  12: [{ x: M, y: T }, { x: R, y: T }, { x: Q3, y: Q1 }],
};

// Rashi numbers tucked cleanly near the inner apex of every house (zero clash with pills)
export const NORTH_RASHI_LABEL_POS: Record<number, Point> = {
  1: { x: M, y: M - 20 },
  2: { x: Q1, y: Q1 - 15 },
  3: { x: Q1 - 16, y: Q1 },
  4: { x: M - 20, y: M },
  5: { x: Q1 - 16, y: Q3 },
  6: { x: Q1, y: Q3 + 15 },
  7: { x: M, y: M + 20 },
  8: { x: Q3, y: Q3 + 15 },
  9: { x: Q3 + 16, y: Q3 },
  10: { x: M + 20, y: M },
  11: { x: Q3 + 16, y: Q1 },
  12: { x: Q3, y: Q1 - 15 },
};

/** Exact point-in-polygon helper (used for layout verification & assertions). */
export function isPointInPolygon(pt: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Generates strictly non-overlapping, polygon-contained pill positions inside any
 * of the 12 North Indian houses for 1..12+ bodies — verified programmatically.
 */
export function layoutNorthHouseItems(
  house: number,
  count: number,
  compact = false,
): PlacedItem[] {
  if (count === 0) return [];

  // Diamond houses (1, 4, 7, 10)
  if (house === 1 || house === 4 || house === 7 || house === 10) {
    const cx = house === 1 || house === 7 ? M : house === 4 ? Q1 - 4 : Q3 + 4;
    const cy = house === 4 || house === 10 ? M : house === 1 ? Q1 - 4 : Q3 + 4;
    const dims =
      count <= 2
        ? { w: compact ? 46 : 52, h: compact ? 20 : 23, gapX: 6, gapY: 6, fontSize: compact ? 12.2 : 13.5, orbRadius: compact ? 4.8 : 5.4 }
        : count <= 4
          ? { w: compact ? 42 : 46, h: compact ? 19 : 21, gapX: 5, gapY: 5, fontSize: compact ? 11.2 : 12, orbRadius: compact ? 4.2 : 4.8 }
          : count <= 6
            ? { w: 40, h: 18, gapX: 4, gapY: 4.5, fontSize: 10.6, orbRadius: 3.8 }
            : count <= 9
              ? { w: 35, h: 16, gapX: 3.5, gapY: 3.5, fontSize: 9.8, orbRadius: 3.2 }
              : { w: 31, h: 14.5, gapX: 2.5, gapY: 2.8, fontSize: 8.8, orbRadius: 2.7 };

    const cols = count === 1 ? 1 : count <= 4 ? 2 : 3;
    const rows = Math.ceil(count / cols);
    const totalH = rows * dims.h + (rows - 1) * dims.gapY;
    const startY = cy - totalH / 2 + dims.h / 2;

    const items: PlacedItem[] = [];
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const inRow = r === rows - 1 ? count - r * cols : cols;
      const rowW = inRow * dims.w + (inRow - 1) * dims.gapX;
      items.push({
        x: cx - rowW / 2 + c * (dims.w + dims.gapX) + dims.w / 2,
        y: startY + r * (dims.h + dims.gapY),
        w: dims.w,
        h: dims.h,
        fontSize: dims.fontSize,
        orbRadius: dims.orbRadius,
      });
    }
    return items;
  }

  // Horizontal triangles (2, 12 top; 6, 8 bottom)
  // Row width shrinks linearly by 2px per 1px moving toward the apex!
  if (house === 2 || house === 12 || house === 6 || house === 8) {
    const cx = house === 2 || house === 6 ? Q1 : Q3;
    const isTop = house === 2 || house === 12;
    const baseEdgeY = isTop ? T : B;
    const apexY = isTop ? Q1 : Q3;
    const dir = isTop ? 1 : -1;
    // Reserved apex margin keeps pills well clear of the Rashi number
    const rashiClearanceY = isTop ? apexY - 26 : apexY + 26;

    const tiers = [
      { w: compact ? 44 : 50, h: compact ? 19 : 21, gapX: 5, gapY: 4.5, padEdge: 6, fontSize: compact ? 11.5 : 12.8, orbRadius: compact ? 4.4 : 4.8 },
      { w: 40, h: 17.5, gapX: 4, gapY: 4, padEdge: 5, fontSize: 10.6, orbRadius: 3.8 },
      { w: 34, h: 15.5, gapX: 3, gapY: 3.2, padEdge: 4, fontSize: 9.6, orbRadius: 3.1 },
      { w: 30, h: 14, gapX: 2.5, gapY: 2.8, padEdge: 3.5, fontSize: 8.6, orbRadius: 2.6 },
      { w: 26, h: 13, gapX: 2, gapY: 2.4, padEdge: 3, fontSize: 8.0, orbRadius: 2.2 },
    ];

    for (const d of tiers) {
      const slots: PlacedItem[] = [];
      let rowY = baseEdgeY + dir * (d.padEdge + d.h / 2);

      while (slots.length < count) {
        const innerEdgeY = rowY + dir * (d.h / 2);
        if (isTop ? innerEdgeY > rashiClearanceY : innerEdgeY < rashiClearanceY) break;
        const halfSpan = Math.abs(innerEdgeY - apexY) - 4; // 4px clear of diagonals
        const maxCols = Math.floor((halfSpan * 2 + d.gapX) / (d.w + d.gapX));
        if (maxCols <= 0) break;

        const take = Math.min(maxCols, count - slots.length);
        const rowW = take * d.w + (take - 1) * d.gapX;
        for (let c = 0; c < take; c++) {
          slots.push({
            x: cx - rowW / 2 + c * (d.w + d.gapX) + d.w / 2,
            y: rowY,
            w: d.w,
            h: d.h,
            fontSize: d.fontSize,
            orbRadius: d.orbRadius,
          });
        }
        rowY += dir * (d.h + d.gapY);
      }

      if (slots.length === count) {
        // Gently shift single-row groups slightly inward for optical centering
        if (count <= 3 && slots.every((s) => s.y === slots[0].y)) {
          const testInner = slots[0].y + dir * (d.h / 2 + 6);
          const halfSpan = Math.abs(testInner - apexY) - 4;
          const rowW = count * d.w + (count - 1) * d.gapX;
          if (rowW / 2 <= halfSpan && (isTop ? testInner <= rashiClearanceY : testInner >= rashiClearanceY)) {
            return slots.map((s) => ({ ...s, y: s.y + dir * 6 }));
          }
        }
        return slots;
      }
    }
    return [];
  }

  // Vertical triangles (3, 5 left; 9, 11 right)
  // Column height shrinks linearly by 2px per 1px moving toward the apex!
  const cy = house === 3 || house === 11 ? Q1 : Q3;
  const isLeft = house === 3 || house === 5;
  const baseEdgeX = isLeft ? L : R;
  const apexX = isLeft ? Q1 : Q3;
  const dir = isLeft ? 1 : -1;
  const rashiClearanceX = isLeft ? apexX - 27 : apexX + 27;

  const colTiers = [
    { w: compact ? 43 : 48, h: compact ? 19 : 21, gapX: 4, gapY: 5, padEdge: 6, fontSize: compact ? 11.4 : 12.6, orbRadius: compact ? 4.2 : 4.8 },
    { w: 38, h: 17, gapX: 3.5, gapY: 4, padEdge: 5, fontSize: 10.4, orbRadius: 3.6 },
    { w: 33, h: 15, gapX: 3, gapY: 3.2, padEdge: 4, fontSize: 9.4, orbRadius: 3.0 },
    { w: 28, h: 13.5, gapX: 2.5, gapY: 2.6, padEdge: 3.5, fontSize: 8.4, orbRadius: 2.4 },
    { w: 25, h: 12.5, gapX: 2, gapY: 2.2, padEdge: 3, fontSize: 7.9, orbRadius: 2.1 },
  ];

  for (const d of colTiers) {
    const slots: PlacedItem[] = [];
    let colX = baseEdgeX + dir * (d.padEdge + d.w / 2);

    while (slots.length < count) {
      const innerEdgeX = colX + dir * (d.w / 2);
      if (isLeft ? innerEdgeX > rashiClearanceX : innerEdgeX < rashiClearanceX) break;
      const halfH = Math.abs(innerEdgeX - apexX) - 4;
      const maxRows = Math.floor((halfH * 2 + d.gapY) / (d.h + d.gapY));
      if (maxRows <= 0) break;

      const take = Math.min(maxRows, count - slots.length);
      const colH = take * d.h + (take - 1) * d.gapY;
      const startY = cy - colH / 2 + d.h / 2;
      for (let r = 0; r < take; r++) {
        slots.push({
          x: colX,
          y: startY + r * (d.h + d.gapY),
          w: d.w,
          h: d.h,
          fontSize: d.fontSize,
          orbRadius: d.orbRadius,
        });
      }
      colX += dir * (d.w + d.gapX);
    }

    if (slots.length === count) {
      if (slots.every((s) => s.x === slots[0].x)) {
        const testInner = slots[0].x + dir * (d.w / 2 + 6);
        const halfH = Math.abs(testInner - apexX) - 4;
        const colH = count * d.h + (count - 1) * d.gapY;
        if (colH / 2 <= halfH && (isLeft ? testInner <= rashiClearanceX : testInner >= rashiClearanceX)) {
          return slots.map((s) => ({ ...s, x: s.x + dir * 6 }));
        }
      }
      return slots;
    }
  }
  return [];
}

/**
 * Iterative circular angular-repulsion algorithm for the Sky Wheel chart so
 * planets at identical or sub-degree conjunctions never overlap labels.
 */
export function resolveCircularAngles(
  rawAngles: number[],
  minGapDeg = 13.5,
  iterations = 80,
): number[] {
  const n = rawAngles.length;
  if (n <= 1) return [...rawAngles];

  const indexed = rawAngles
    .map((angle, idx) => ({ angle: ((angle % 360) + 360) % 360, idx }))
    .sort((a, b) => a.angle - b.angle);

  const cur = indexed.map((item) => item.angle);

  for (let iter = 0; iter < iterations; iter++) {
    let moved = false;
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      let diff = cur[next] - cur[i];
      if (next === 0) diff += 360;
      if (diff < minGapDeg) {
        const push = (minGapDeg - diff) * 0.52;
        cur[i] -= push;
        cur[next] += push;
        moved = true;
      }
    }
    for (let i = 0; i < n; i++) {
      cur[i] = ((cur[i] % 360) + 360) % 360;
    }
    if (!moved) break;
  }

  const result = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    result[indexed[i].idx] = cur[i];
  }
  return result;
}
