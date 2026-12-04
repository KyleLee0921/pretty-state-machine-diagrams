// Adapter from Group F (yyyunx/pretty-state-machine-diagrams) 0.1.0-draft SMD/Layout JSON into G01 { model, layout }.
// Supports paired { model, layout } payloads or standalone Group F SMD models (layout via previewLayout).
import {previewLayout} from './preview-layout.mjs';

const PSEUDO_MAP = {
  initial: 'initial',
  choice: 'choice',
  junction: 'junction',
  fork: 'fork',
  join: 'join',
  shallowHistory: 'shallowH',
  deepHistory: 'deepH',
  entryPoint: 'entryP',
  exitPoint: 'exitP',
  terminate: 'terminate',
};

const num = (v) => typeof v === 'number' && Number.isFinite(v);
const boxOk = (b) => b && [b.x, b.y, b.width, b.height].every(num) && b.width > 0 && b.height > 0;
const textWidth = (s, ascii = 8, wide = 15) =>
  Array.from(s ?? '').reduce((w, c) => w + (/[\u0000-\u007f]/.test(c) ? ascii : wide), 0);

function isOnBoxBoundary(px, py, box, tol = 3) {
  if (!boxOk(box)) return false;
  const inX = px >= box.x - tol && px <= box.x + box.width + tol;
  const inY = py >= box.y - tol && py <= box.y + box.height + tol;
  if (!inX || !inY) return false;
  const dist = Math.min(
    Math.abs(px - box.x),
    Math.abs(px - (box.x + box.width)),
    Math.abs(py - box.y),
    Math.abs(py - (box.y + box.height))
  );
  return dist <= tol;
}

export function isGroupFModel(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  if (input.schemaVersion === '0.1.0-draft' && Array.isArray(input.regions)) return true;
  const m = input.model ?? input.smdModel;
  return Boolean(m && typeof m === 'object' && m.schemaVersion === '0.1.0-draft' && Array.isArray(m.regions));
}

function formatGroupFBehaviors(behaviors) {
  if (!behaviors || typeof behaviors !== 'object') return [];
  const lines = [];
  for (const key of ['entry', 'do', 'exit']) {
    if (Array.isArray(behaviors[key])) {
      for (const item of behaviors[key]) {
        if (typeof item === 'string' && item.trim()) lines.push(`${key} / ${item.trim()}`);
      }
    }
  }
  if (Array.isArray(behaviors.defer)) {
    for (const item of behaviors.defer) {
      if (typeof item === 'string' && item.trim()) lines.push(`${item.trim()} / defer`);
    }
  }
  if (typeof behaviors.invariant === 'string' && behaviors.invariant.trim()) {
    lines.push(`{${behaviors.invariant.trim()}}`);
  }
  return lines;
}

function formatGroupFLabel(edge) {
  const hasStructured =
    (Array.isArray(edge.triggers) && edge.triggers.length > 0) ||
    (typeof edge.guard === 'string' && edge.guard.trim()) ||
    (typeof edge.effect === 'string' && edge.effect.trim());
  if (hasStructured) {
    const label = {};
    if (Array.isArray(edge.triggers) && edge.triggers.length) {
      label.trigger = edge.triggers.join(', ');
    }
    if (typeof edge.guard === 'string' && edge.guard.trim()) {
      label.guard = edge.guard.trim().replace(/^\[(.*)\]$/, '$1');
    }
    if (typeof edge.effect === 'string' && edge.effect.trim()) {
      label.effect = edge.effect.trim().replace(/^\/\s*/, '');
    }
    return label;
  }
  if (typeof edge.sourceText === 'string' && edge.sourceText.trim()) {
    const raw = edge.sourceText.trim();
    const m = /^(.*?)\s*(?:\[(.*?)\])?\s*(?:\/\s*(.*))?$/.exec(raw);
    if (m) {
      const out = {};
      if (m[1]?.trim()) out.trigger = m[1].trim();
      if (m[2]?.trim()) out.guard = m[2].trim();
      if (m[3]?.trim()) out.effect = m[3].trim();
      return out;
    }
    return { trigger: raw };
  }
  return {};
}

function separatorFromGroupF(regPlacement, name, fallbackY) {
  const segs = regPlacement.separatorSegments;
  const lb = regPlacement.labelBounds;
  if (Array.isArray(segs) && segs.length > 0) {
    const first = segs[0];
    const last = segs[segs.length - 1];
    const x1 = first[0].x;
    const y1 = first[0].y;
    const x2 = last[1].x;
    const y2 = last[1].y;
    if (!name) return { x1, y1, x2, y2 };
    const totalLen = Math.hypot(x2 - x1, y2 - y1);
    let gapStart;
    let gapEnd;
    if (segs.length >= 2) {
      gapStart = Math.hypot(first[1].x - x1, first[1].y - y1);
      gapEnd = Math.hypot(last[0].x - x1, last[0].y - y1);
    } else {
      const w = boxOk(lb) ? lb.width : textWidth(name) + 12;
      gapStart = Math.max(2, totalLen / 2 - w / 2 - 4);
      gapEnd = Math.min(totalLen - 2, totalLen / 2 + w / 2 + 4);
    }
    const labelX = boxOk(lb) ? lb.x + lb.width / 2 : (x1 + x2) / 2;
    const labelY = boxOk(lb) ? lb.y + lb.height / 2 : (y1 + y2) / 2;
    const sep = { x1, y1, x2, y2, gapStart, gapEnd, labelX, labelY };
    if (boxOk(lb)) sep.labelBounds = { ...lb };
    return sep;
  }
  if (!name) return undefined;
  const b = regPlacement.bounds;
  const x1 = b.x;
  const x2 = b.x + b.width;
  const y = fallbackY ?? b.y;
  const len = Math.max(1, x2 - x1);
  const half = Math.min(Math.max(textWidth(name) / 2 + 8, 20), len / 2 - 4);
  const sep = {
    x1,
    y1: y,
    x2,
    y2: y,
    gapStart: Math.max(2, len / 2 - half),
    gapEnd: Math.min(len - 2, len / 2 + half),
    labelX: boxOk(lb) ? lb.x + lb.width / 2 : (x1 + x2) / 2,
    labelY: boxOk(lb) ? lb.y + lb.height / 2 : y,
  };
  if (boxOk(lb)) sep.labelBounds = { ...lb };
  return sep;
}

export function adaptGroupF(input) {
  if (!isGroupFModel(input)) {
    throw Error('Group F 0.1.0-draft: expected model with schemaVersion "0.1.0-draft"');
  }
  const srcModel = input.regions ? input : (input.model ?? input.smdModel);
  const srcLayout = input.regions ? null : input.layout;

  if (typeof srcModel.id !== 'string' || !srcModel.id || /\s/.test(srcModel.id)) {
    throw Error('Group F 0.1.0-draft: invalid model id');
  }
  if (srcLayout !== null && srcLayout !== undefined) {
    if (typeof srcLayout !== 'object' || srcLayout.schemaVersion !== srcModel.schemaVersion) {
      throw Error('Group F 0.1.0-draft: layout schemaVersion does not match model');
    }
    if (srcLayout.modelId !== srcModel.id) {
      throw Error('Group F 0.1.0-draft: layout.modelId does not match model.id');
    }
    if (!boxOk(srcLayout.viewport)) {
      throw Error('Group F 0.1.0-draft: valid layout.viewport required');
    }
  }

  const model = { vertices: [], regions: [], transitions: [] };
  const layout = srcLayout
    ? { width: srcLayout.viewport.width, height: srcLayout.viewport.height, vertices: {}, regions: {}, transitions: {} }
    : null;
  const diagnostics = ['Group F 0.1.0-draft input adapted to G01 Model + Layout.'];
  const seenIds = new Set();

  function assertUnique(id, kind) {
    if (typeof id !== 'string' || !id || /\s/.test(id) || seenIds.has(id)) {
      throw Error(`Group F 0.1.0-draft: invalid or duplicate ${kind} id ${id}`);
    }
    seenIds.add(id);
  }

  function visitRegion(reg, parentCompositeId) {
    assertUnique(reg.id, 'region');
    if (parentCompositeId) {
      const gReg = { id: reg.id, parent: parentCompositeId };
      if (typeof reg.displayName === 'string' && reg.displayName.trim()) {
        gReg.name = reg.displayName;
      }
      model.regions.push(gReg);
      if (layout) {
        const rp = srcLayout.regions?.[reg.id];
        if (!rp || !boxOk(rp.bounds)) {
          throw Error(`Group F 0.1.0-draft: missing layout.regions.${reg.id}.bounds`);
        }
        const gRegLayout = { ...rp.bounds };
        const sep = separatorFromGroupF(rp, gReg.name, rp.bounds.y);
        if (sep) gRegLayout.separator = sep;
        layout.regions[reg.id] = gRegLayout;
      }
    }

    for (const v of reg.vertices ?? []) {
      assertUnique(v.id, 'vertex');
      let kind;
      if (v.kind === 'state') kind = 'simple';
      else if (v.kind === 'composite') kind = 'composite';
      else if (v.kind === 'final') kind = 'final';
      else if (v.kind === 'pseudostate') {
        kind = PSEUDO_MAP[v.pseudostateKind];
        if (!kind) throw Error(`Group F 0.1.0-draft: unsupported pseudostateKind ${v.pseudostateKind}`);
      } else {
        throw Error(`Group F 0.1.0-draft: unsupported vertex kind ${v.kind}`);
      }

      const gVertex = { id: v.id, kind };
      if (typeof v.displayName === 'string' && v.displayName.trim()) {
        gVertex.name = v.displayName;
      }
      const behaviors = formatGroupFBehaviors(v.behaviors);
      if (behaviors.length) gVertex.behaviors = behaviors;

      let assignedBoundary = false;
      if (layout) {
        const np = srcLayout.nodes?.[v.id];
        if (!np || !boxOk(np.bounds)) {
          throw Error(`Group F 0.1.0-draft: missing layout.nodes.${v.id}.bounds`);
        }
        const box = { ...np.bounds };
        if (kind === 'entryP' || kind === 'exitP') {
          const cx = box.x + box.width / 2;
          const cy = box.y + box.height / 2;
          if (parentCompositeId && isOnBoxBoundary(cx, cy, layout.vertices[parentCompositeId])) {
            gVertex.boundaryOwner = parentCompositeId;
            assignedBoundary = true;
          }
        }
        if (gVertex.name && !['simple', 'composite', 'submachine'].includes(kind)) {
          box.nameAnchor = boxOk(np.labelBounds)
            ? { x: np.labelBounds.x + np.labelBounds.width / 2, y: np.labelBounds.y + np.labelBounds.height / 2 }
            : { x: box.x + box.width / 2, y: box.y + box.height + 12 };
        }
        layout.vertices[v.id] = box;
      }
      if (!assignedBoundary && parentCompositeId) {
        gVertex.region = reg.id;
      }
      model.vertices.push(gVertex);

      if (kind === 'composite') {
        if (!Array.isArray(v.regions) || !v.regions.length) {
          throw Error(`Group F 0.1.0-draft: composite ${v.id} requires non-empty regions`);
        }
        for (const childReg of v.regions) visitRegion(childReg, v.id);
      }
    }

    for (const tr of reg.transitions ?? []) {
      assertUnique(tr.id, 'transition');
      const label = formatGroupFLabel(tr);
      model.transitions.push({ id: tr.id, source: tr.sourceId, target: tr.targetId, label });
      if (layout) {
        const ep = srcLayout.edges?.[tr.id];
        if (!ep || !Array.isArray(ep.points) || ep.points.length < 2) {
          throw Error(`Group F 0.1.0-draft: missing layout.edges.${tr.id}.points`);
        }
        for (const pt of ep.points) {
          if (!pt || !num(pt.x) || !num(pt.y)) {
            throw Error(`Group F 0.1.0-draft: invalid point in layout.edges.${tr.id}`);
          }
        }
        const d = ep.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const trLayout = { path: d };
        if (boxOk(ep.labelBounds)) {
          trLayout.labelX = ep.labelBounds.x + ep.labelBounds.width / 2;
          trLayout.labelY = ep.labelBounds.y + ep.labelBounds.height / 2;
        } else {
          const mid = ep.points[Math.floor(ep.points.length / 2)];
          trLayout.labelX = mid.x;
          trLayout.labelY = mid.y - 10;
        }
        layout.transitions[tr.id] = trLayout;
      }
    }
  }

  for (const reg of srcModel.regions) visitRegion(reg, null);

  const vertexIds = new Set(model.vertices.map((v) => v.id));
  for (const tr of model.transitions) {
    if (!vertexIds.has(tr.source) || !vertexIds.has(tr.target)) {
      throw Error(`Group F 0.1.0-draft: transition ${tr.id} has dangling endpoint`);
    }
  }

  if (layout) {
    return { model, layout, diagnostics };
  }
  diagnostics.push('Group F SMD model had no supplied layout; generated provisional previewLayout.');
  return { model, layout: previewLayout(model), diagnostics };
}
