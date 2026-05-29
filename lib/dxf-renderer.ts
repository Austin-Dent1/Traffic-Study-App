import DxfParser, { IDxf } from 'dxf-parser';
import { IEntity } from 'dxf-parser/dist/entities/geomtry';
import { ILineEntity } from 'dxf-parser/dist/entities/line';
import { ILwpolylineEntity, IVertex } from 'dxf-parser/dist/entities/lwpolyline';
import { IArcEntity } from 'dxf-parser/dist/entities/arc';
import { ICircleEntity } from 'dxf-parser/dist/entities/circle';
import { ITextEntity } from 'dxf-parser/dist/entities/text';
import { IMtextEntity } from 'dxf-parser/dist/entities/mtext';
import { IInsertEntity } from 'dxf-parser/dist/entities/insert';
import { IPolylineEntity } from 'dxf-parser/dist/entities/polyline';
import { ISplineEntity } from 'dxf-parser/dist/entities/spline';
import { aciToHex } from './aci-colors';

export interface LayerInfo {
  name: string;
  color: string;
  visible: boolean;
}

export interface DxfBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface ParsedDxf {
  raw: IDxf;
  layers: LayerInfo[];
  bounds: DxfBounds;
}

function resolveColor(entity: IEntity, layerColors: Map<string, string>): string {
  const aci = entity.colorIndex ?? entity.color;
  if (aci !== undefined && aci !== 256 && aci !== 0) {
    return aciToHex(aci, '#000000');
  }
  return layerColors.get(entity.layer ?? '0') ?? '#000000';
}

export function parseDxf(text: string): ParsedDxf | null {
  const parser = new DxfParser();
  let raw: IDxf | null;
  try {
    raw = parser.parseSync(text);
  } catch {
    return null;
  }
  if (!raw) return null;

  const layerDefs = raw.tables?.layer?.layers ?? {};
  const layers: LayerInfo[] = Object.values(layerDefs).map((l) => ({
    name: l.name,
    color: aciToHex(l.colorIndex ?? l.color, '#000000'),
    visible: l.visible !== false,
  }));
  if (!layers.find((l) => l.name === '0')) {
    layers.unshift({ name: '0', color: '#000000', visible: true });
  }

  const bounds = computeBounds(raw);
  return { raw, layers, bounds };
}

function computeBounds(dxf: IDxf): DxfBounds {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  function expand(x: number, y: number) {
    if (!isFinite(x) || !isFinite(y)) return;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }

  function walkEntities(entities: IEntity[]) {
    for (const e of entities) {
      switch (e.type) {
        case 'LINE':
          (e as ILineEntity).vertices?.forEach((v) => expand(v.x, v.y)); break;
        case 'LWPOLYLINE':
          (e as ILwpolylineEntity).vertices?.forEach((v) => expand(v.x, v.y)); break;
        case 'POLYLINE':
          (e as IPolylineEntity).vertices?.forEach((v) => expand(v.x, v.y)); break;
        case 'ARC':
        case 'CIRCLE': {
          const arc = e as IArcEntity;
          expand(arc.center.x - arc.radius, arc.center.y - arc.radius);
          expand(arc.center.x + arc.radius, arc.center.y + arc.radius);
          break;
        }
        case 'TEXT':
          expand((e as ITextEntity).startPoint.x, (e as ITextEntity).startPoint.y); break;
        case 'MTEXT':
          expand((e as IMtextEntity).position.x, (e as IMtextEntity).position.y); break;
        case 'INSERT':
          expand((e as IInsertEntity).position.x, (e as IInsertEntity).position.y); break;
        case 'SPLINE': {
          const sp = e as ISplineEntity;
          (sp.controlPoints ?? sp.fitPoints ?? []).forEach((v) => expand(v.x, v.y)); break;
        }
      }
    }
  }

  walkEntities(dxf.entities ?? []);
  const modelBlock = dxf.blocks?.['*Model_Space'] ?? dxf.blocks?.['*MODEL_SPACE'];
  if (modelBlock?.entities) walkEntities(modelBlock.entities);

  if (!isFinite(minX)) return { minX: 0, minY: 0, maxX: 100, maxY: 100, width: 100, height: 100 };

  const pad = Math.max(maxX - minX, maxY - minY) * 0.02;
  return {
    minX: minX - pad,
    minY: minY - pad,
    maxX: maxX + pad,
    maxY: maxY + pad,
    width: (maxX - minX) + pad * 2,
    height: (maxY - minY) + pad * 2,
  };
}

export function stripMtextFormatting(text: string): string {
  return text
    .replace(/\\[pPfFhHwWqQaAbBlLoO];/g, '')
    .replace(/\\[cCiIkKnNsSuU]/g, '')
    .replace(/\{\\[^;]+;([^}]*)\}/g, '$1')
    .replace(/\\P/g, '\n')
    .replace(/\\~/g, ' ')
    .replace(/\\\\/g, '\\')
    .replace(/\\[A-Za-z0-9.]+;?/g, '')
    .trim();
}

export interface RenderContext {
  bounds: DxfBounds;
  canvasWidth: number;
  canvasHeight: number;
  visibleLayers: Set<string>;
  layerColors: Map<string, string>;
}

export function worldToScreen(wx: number, wy: number, ctx: RenderContext): [number, number] {
  const { bounds, canvasWidth, canvasHeight } = ctx;
  const scale = Math.min(canvasWidth / bounds.width, canvasHeight / bounds.height);
  const offsetX = (canvasWidth - bounds.width * scale) / 2;
  const offsetY = (canvasHeight - bounds.height * scale) / 2;
  return [
    (wx - bounds.minX) * scale + offsetX,
    canvasHeight - ((wy - bounds.minY) * scale + offsetY),
  ];
}

function screenScale(ctx: RenderContext): number {
  return Math.min(ctx.canvasWidth / ctx.bounds.width, ctx.canvasHeight / ctx.bounds.height);
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number, ctx: RenderContext): string {
  const [scx, scy] = worldToScreen(cx, cy, ctx);
  const sr = r * screenScale(ctx);
  let span = endDeg - startDeg;
  if (span <= 0) span += 360;
  if (span >= 359.9) {
    return `M ${scx - sr},${scy} A ${sr},${sr} 0 1 0 ${scx + sr},${scy} A ${sr},${sr} 0 1 0 ${scx - sr},${scy}`;
  }
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const x1 = scx + sr * Math.cos(startRad);
  const y1 = scy - sr * Math.sin(startRad);
  const x2 = scx + sr * Math.cos(endRad);
  const y2 = scy - sr * Math.sin(endRad);
  const largeArc = span > 180 ? 1 : 0;
  return `M ${x1},${y1} A ${sr},${sr} 0 ${largeArc} 0 ${x2},${y2}`;
}

function bulgeArcPath(x1: number, y1: number, x2: number, y2: number, bulge: number, ctx: RenderContext): string {
  const d = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const r = (d / 2) * ((bulge ** 2 + 1) / (2 * Math.abs(bulge)));
  const a = 4 * Math.atan(Math.abs(bulge));
  const [sx2, sy2] = worldToScreen(x2, y2, ctx);
  const sr = r * screenScale(ctx);
  const largeArc = a > Math.PI ? 1 : 0;
  const sweep = bulge > 0 ? 0 : 1;
  return ` A ${sr},${sr} 0 ${largeArc} ${sweep} ${sx2},${sy2}`;
}

function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function entityToSvgElement(
  entity: IEntity,
  ctx: RenderContext
): string | null {
  const { visibleLayers, layerColors } = ctx;
  if (!visibleLayers.has(entity.layer ?? '0')) return null;

  const color = resolveColor(entity, layerColors);
  const sw = Math.max(0.4, 1 / screenScale(ctx));

  switch (entity.type) {
    case 'LINE': {
      const verts = (entity as ILineEntity).vertices;
      if (!verts || verts.length < 2) return null;
      const [x1, y1] = worldToScreen(verts[0].x, verts[0].y, ctx);
      const [x2, y2] = worldToScreen(verts[1].x, verts[1].y, ctx);
      return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${f(sw)}"/>`;
    }
    case 'LWPOLYLINE': {
      const lw = entity as ILwpolylineEntity;
      if (!lw.vertices?.length) return null;
      const verts = lw.vertices;
      const [sx0, sy0] = worldToScreen(verts[0].x, verts[0].y, ctx);
      let d = `M ${f(sx0)},${f(sy0)}`;
      for (let i = 1; i < verts.length; i++) {
        const prev = verts[i - 1];
        const cur = verts[i];
        if (prev.bulge && Math.abs(prev.bulge) > 0.0001) {
          d += bulgeArcPath(prev.x, prev.y, cur.x, cur.y, prev.bulge, ctx);
        } else {
          const [sx, sy] = worldToScreen(cur.x, cur.y, ctx);
          d += ` L ${f(sx)},${f(sy)}`;
        }
      }
      if (lw.shape) {
        const last = verts[verts.length - 1];
        if (last.bulge && Math.abs(last.bulge) > 0.0001) {
          d += bulgeArcPath(last.x, last.y, verts[0].x, verts[0].y, last.bulge, ctx);
        } else {
          d += ' Z';
        }
      }
      return `<path d="${d}" stroke="${color}" stroke-width="${f(sw)}" fill="none"/>`;
    }
    case 'POLYLINE': {
      const pl = entity as IPolylineEntity;
      if (!pl.vertices?.length) return null;
      const pts = pl.vertices.map((v) => { const [sx, sy] = worldToScreen(v.x, v.y, ctx); return `${f(sx)},${f(sy)}`; });
      return `<polyline points="${pts.join(' ')}" stroke="${color}" stroke-width="${f(sw)}" fill="none"/>`;
    }
    case 'ARC': {
      const arc = entity as IArcEntity;
      const d = arcPath(arc.center.x, arc.center.y, arc.radius, arc.startAngle, arc.endAngle, ctx);
      return `<path d="${d}" stroke="${color}" stroke-width="${f(sw)}" fill="none"/>`;
    }
    case 'CIRCLE': {
      const circle = entity as ICircleEntity;
      const [cx, cy] = worldToScreen(circle.center.x, circle.center.y, ctx);
      const sr = circle.radius * screenScale(ctx);
      return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sr)}" stroke="${color}" stroke-width="${f(sw)}" fill="none"/>`;
    }
    case 'TEXT': {
      const txt = entity as ITextEntity;
      if (!txt.text?.trim()) return null;
      const [tx, ty] = worldToScreen(txt.startPoint.x, txt.startPoint.y, ctx);
      const fontSize = Math.max(6, (txt.textHeight ?? 2) * screenScale(ctx));
      const rot = txt.rotation ? -txt.rotation : 0;
      const xf = rot ? ` transform="rotate(${rot},${f(tx)},${f(ty)})"` : '';
      return `<text x="${f(tx)}" y="${f(ty)}" font-size="${f(fontSize)}" fill="${color}" font-family="Arial,sans-serif"${xf}>${escapeXml(txt.text)}</text>`;
    }
    case 'MTEXT': {
      const mt = entity as IMtextEntity;
      const rawText = stripMtextFormatting(mt.text ?? '');
      if (!rawText.trim()) return null;
      const [tx, ty] = worldToScreen(mt.position.x, mt.position.y, ctx);
      const fontSize = Math.max(6, (mt.height ?? 2) * screenScale(ctx));
      const rot = mt.rotation ? -mt.rotation : 0;
      const xf = rot ? `rotate(${rot},${f(tx)},${f(ty)})` : '';
      const lines = rawText.split('\n');
      const lineHeight = fontSize * 1.2;
      const spans = lines.map((line, i) => `<tspan x="${f(tx)}" dy="${i === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`).join('');
      return `<text x="${f(tx)}" y="${f(ty)}" font-size="${f(fontSize)}" fill="${color}" font-family="Arial,sans-serif" transform="${xf}">${spans}</text>`;
    }
    case 'SPLINE': {
      const sp = entity as ISplineEntity;
      const pts = sp.fitPoints ?? sp.controlPoints;
      if (!pts?.length) return null;
      const points = pts.map((v) => { const [sx, sy] = worldToScreen(v.x, v.y, ctx); return `${f(sx)},${f(sy)}`; });
      return `<polyline points="${points.join(' ')}" stroke="${color}" stroke-width="${f(sw)}" fill="none" opacity="0.8"/>`;
    }
    default:
      return null;
  }
}

function f(n: number): string {
  return n.toFixed(2);
}

export function getAllEntities(dxf: IDxf): IEntity[] {
  const entities: IEntity[] = [...(dxf.entities ?? [])];
  const modelBlock = dxf.blocks?.['*Model_Space'] ?? dxf.blocks?.['*MODEL_SPACE'];
  if (modelBlock?.entities) entities.push(...modelBlock.entities);
  return entities;
}

export function expandInserts(entities: IEntity[], dxf: IDxf): IEntity[] {
  const result: IEntity[] = [];
  for (const e of entities) {
    if (e.type === 'INSERT') {
      const ins = e as IInsertEntity;
      const block = dxf.blocks?.[ins.name];
      if (block?.entities?.length) {
        for (const be of block.entities) {
          if (be.type !== 'INSERT') result.push(transformEntity(be, ins));
        }
        continue;
      }
    }
    result.push(e);
  }
  return result;
}

function transformEntity(entity: IEntity, ins: IInsertEntity): IEntity {
  const { position, xScale = 1, yScale = 1, rotation = 0 } = ins;
  const rad = (rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  function tp(x: number, y: number) {
    const lx = x * xScale;
    const ly = y * yScale;
    return { x: position.x + lx * cos - ly * sin, y: position.y + lx * sin + ly * cos, z: 0 };
  }

  const clone: IEntity = JSON.parse(JSON.stringify(entity));
  switch (clone.type) {
    case 'LINE': {
      const line = clone as ILineEntity;
      line.vertices = line.vertices?.map((v) => ({ ...tp(v.x, v.y), z: v.z }));
      break;
    }
    case 'LWPOLYLINE': {
      const lw = clone as ILwpolylineEntity;
      lw.vertices = lw.vertices?.map((v) => ({ ...tp(v.x, v.y), startWidth: v.startWidth, endWidth: v.endWidth, bulge: v.bulge } as IVertex));
      break;
    }
    case 'ARC':
    case 'CIRCLE': {
      const arc = clone as IArcEntity;
      arc.center = tp(arc.center.x, arc.center.y);
      arc.radius = arc.radius * Math.max(Math.abs(xScale), Math.abs(yScale));
      break;
    }
    case 'TEXT': {
      const txt = clone as ITextEntity;
      txt.startPoint = { ...tp(txt.startPoint.x, txt.startPoint.y), z: txt.startPoint.z };
      break;
    }
    case 'MTEXT': {
      const mt = clone as IMtextEntity;
      mt.position = { ...tp(mt.position.x, mt.position.y), z: mt.position.z };
      break;
    }
  }
  return clone;
}
