// Adapter from external Schema 1.0 JSON (smd-renderer1 contract) into G01 { model, layout }.
// Fixes upstream UML/geometry defects during translation without inventing PA semantics.

const PSEUDO_MAP = {
  initial: 'initial',
  final: 'final',
  terminate: 'terminate',
  choice: 'choice',
  junction: 'junction',
  shallowHistory: 'shallowH',
  deepHistory: 'deepH',
  fork: 'fork',
  join: 'join',
  entryPoint: 'entryP',
  exitPoint: 'exitP',
};

const STATE_KINDS = new Set(['simple', 'composite', 'submachine']);
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const textWidth = (s, ascii = 8, wide = 15) =>
  Array.from(s ?? '').reduce((w, c) => w + (/[\u0000-\u007f]/.test(c) ? ascii : wide), 0);

export function isSchema1Model(input) {
  return Boolean(input && typeof input === 'object' && !Array.isArray(input) && input.schemaVersion === '1.0');
}

function pointToBoxDistance(px, py, box) {
  const dx = px < box.x ? box.x - px : px > box.x + box.width ? px - (box.x + box.width) : 0;
  const dy = py < box.y ? box.y - py : py > box.y + box.height ? py - (box.y + box.height) : 0;
  return Math.hypot(dx, dy);
}

function isOnBoxBoundary(px, py, box, tol = 3) {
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

function formatBehaviorLines(state) {
  const lines = [];
  if (typeof state.invariant === 'string' && state.invariant.trim()) {
    lines.push(`{${state.invariant.trim()}}`);
  }
  if (Array.isArray(state.behaviors)) {
    for (const b of state.behaviors) {
      if (!b || typeof b !== 'object') continue;
      if (b.kind === 'defer') {
        if (b.event) lines.push(`${b.event} / defer`);
      } else if (b.kind === 'invariant') {
        if (b.expression) lines.push(`{${b.expression}}`);
      } else {
        const kind = b.kind || 'do';
        const parts = [b.event, b.expression].filter((v) => typeof v === 'string' && v.trim());
        lines.push(parts.length ? `${kind} / ${parts.join(': ')}` : kind);
      }
    }
  }
  return lines;
}

function normalizeTransitionLabel(t) {
  if (typeof t.label === 'string' && t.label.trim()) {
    const raw = t.label.trim();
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
  const label = {};
  if (typeof t.trigger === 'string' && t.trigger) label.trigger = t.trigger;
  if (typeof t.guard === 'string' && t.guard) label.guard = t.guard.replace(/^\[(.*)\]$/, '$1');
  if (typeof t.effect === 'string' && t.effect) label.effect = t.effect.replace(/^\/\s*/, '');
  return label;
}

function pseudoBox(p, kind) {
  const r = num(p.radius) && p.radius > 0 ? p.radius : 9;
  if (kind === 'fork' || kind === 'join') {
    const vertical = p.orientation === 'vertical';
    const width = num(p.width) && p.width > 0 ? p.width : vertical ? 7 : 52;
    const height = num(p.height) && p.height > 0 ? p.height : vertical ? 52 : 7;
    return { x: p.x - width / 2, y: p.y - height / 2, width, height };
  }
  const radius =
    kind === 'junction'
      ? Math.min(r, 6)
      : kind === 'final' || kind === 'choice'
        ? r + 3
        : kind === 'shallowH' || kind === 'deepH'
          ? r + 4
          : kind === 'entryP' || kind === 'exitP'
            ? r + 2
            : r;
  return { x: p.x - radius, y: p.y - radius, width: radius * 2, height: radius * 2 };
}

function buildSeparator(x1, y1, x2, y2, name) {
  if (!name) return { x1, y1, x2, y2 };
  const length = Math.hypot(x2 - x1, y2 - y1);
  const labelW = textWidth(name) + 16;
  const horizontal = Math.abs(y2 - y1) <= Math.abs(x2 - x1);
  if (horizontal) {
    const mid = length / 2;
    const half = Math.min(Math.max(labelW / 2, 20), Math.max(20, length / 2 - 4));
    return {
      x1,
      y1,
      x2,
      y2,
      gapStart: Math.max(2, mid - half),
      gapEnd: Math.min(length - 2, mid + half),
      labelX: (x1 + x2) / 2,
      labelY: (y1 + y2) / 2,
    };
  }
  const gapStart = Math.min(10, length * 0.1);
  const gapEnd = Math.min(length - 2, gapStart + 24);
  return {
    x1,
    y1,
    x2,
    y2,
    gapStart,
    gapEnd,
    labelX: x1,
    labelY: y1 + (gapStart + gapEnd) / 2,
  };
}

export function adaptSchema1(input) {
  if (!isSchema1Model(input)) {
    throw Error('Schema 1.0: expected object with schemaVersion "1.0"');
  }
  if (!num(input.width) || input.width <= 0 || !num(input.height) || input.height <= 0) {
    throw Error('Schema 1.0: positive numeric width and height required');
  }
  if (!Array.isArray(input.states)) {
    throw Error('Schema 1.0: top-level states must be an array');
  }
  if (!Array.isArray(input.transitions)) {
    throw Error('Schema 1.0: top-level transitions must be an array');
  }

  const model = { vertices: [], regions: [], transitions: [] };
  const layout = { width: input.width, height: input.height, vertices: {}, regions: {}, transitions: {} };
  const diagnostics = ['Schema 1.0 input adapted to G01 Model + Layout.'];

  const usedIds = new Set();
  const vertexByRawId = new Map();
  const pendingTransitions = [];
  let autoCount = 0;

  function allocId(rawId, prefix) {
    let base = typeof rawId === 'string' && rawId.trim() ? rawId.trim() : `${prefix}_${++autoCount}`;
    let id = base;
    if (usedIds.has(id)) {
      let suffix = 1;
      while (usedIds.has(`${prefix}_${base}_${suffix}`)) suffix++;
      id = `${prefix}_${base}_${suffix}`;
    }
    usedIds.add(id);
    return id;
  }

  function addPseudo(p, regionId, parentCompositeId, scopeVertices) {
    if (!p || typeof p !== 'object') throw Error('Schema 1.0: pseudostate must be object');
    const rawType = p.pseudoType || p.type;
    const kind = PSEUDO_MAP[rawType];
    if (!kind) throw Error(`Schema 1.0: unsupported pseudostate type ${rawType}`);
    if (!num(p.x) || !num(p.y)) throw Error(`Schema 1.0: pseudostate ${p.id || rawType} needs numeric x and y`);

    const id = allocId(p.id, 'ps');
    const vertex = { id, kind };
    if (typeof p.name === 'string' && p.name) vertex.name = p.name;
    if (kind === 'entryP' || kind === 'exitP') {
      if (parentCompositeId && isOnBoxBoundary(p.x, p.y, layout.vertices[parentCompositeId])) {
        vertex.boundaryOwner = parentCompositeId;
      } else if (regionId) {
        vertex.region = regionId;
      }
    } else if (regionId) {
      vertex.region = regionId;
    }

    const box = pseudoBox(p, kind);
    if (vertex.name) {
      box.nameAnchor = {
        x: p.x + (num(p.labelDx) ? p.labelDx : 12),
        y: p.y + (num(p.labelDy) ? p.labelDy : -12),
      };
    }

    model.vertices.push(vertex);
    layout.vertices[id] = box;
    scopeVertices.push(id);
    if (typeof p.id === 'string' && p.id && !vertexByRawId.has(p.id)) {
      vertexByRawId.set(p.id, id);
    }
    return id;
  }

  function addState(s, regionId, parentCompositeId, scopeVertices) {
    if (!s || typeof s !== 'object') throw Error('Schema 1.0: state must be object');
    if (s.kind === 'pseudostate') {
      return addPseudo(s, regionId, parentCompositeId, scopeVertices);
    }
    if (!STATE_KINDS.has(s.kind)) {
      throw Error(`Schema 1.0: unsupported state kind ${s.kind}`);
    }
    if (![s.x, s.y, s.width, s.height].every(num) || s.width <= 0 || s.height <= 0) {
      throw Error(`Schema 1.0: state ${s.id || '(unnamed)'} needs positive numeric geometry`);
    }

    const id = allocId(s.id, 'st');
    const behaviors = formatBehaviorLines(s);
    const hasRegions = Array.isArray(s.regions) && s.regions.length > 0;
    const kind = hasRegions ? 'composite' : s.kind;
    const vertex = { id, kind };
    if (regionId) vertex.region = regionId;
    if (typeof s.name === 'string' && s.name) vertex.name = s.name;
    if (behaviors.length) vertex.behaviors = behaviors;
    if (kind === 'submachine') {
      vertex.submachine = typeof s.submachine === 'string' && s.submachine ? s.submachine : s.name || 'Submachine';
      if (!s.submachine) diagnostics.push(`Schema 1.0: submachine reference missing on ${id}; defaulted`);
    }

    model.vertices.push(vertex);
    layout.vertices[id] = { x: s.x, y: s.y, width: s.width, height: s.height };
    scopeVertices.push(id);
    if (typeof s.id === 'string' && s.id && !vertexByRawId.has(s.id)) {
      vertexByRawId.set(s.id, id);
    }

    if (hasRegions) {
      const headerHeight = (vertex.name ? 32 : 12) + (behaviors.length ? behaviors.length * 18 + 16 : 0);
      const regionAreaY = s.y + headerHeight;
      const regionAreaH = Math.max(20, s.y + s.height - regionAreaY);
      const verticalSplit = s.regionDirection === 'vertical';
      const n = s.regions.length;

      s.regions.forEach((r, idx) => {
        if (!r || typeof r !== 'object') throw Error('Schema 1.0: region must be object');
        if (!Array.isArray(r.states)) throw Error(`Schema 1.0: region ${r.id || idx} states must be array`);

        const regId = allocId(r.id, 'reg');
        const reg = { id: regId, parent: id };
        if (typeof r.name === 'string' && r.name) reg.name = r.name;
        model.regions.push(reg);

        const rx = verticalSplit ? s.x + 1 : s.x + (s.width / n) * idx + (idx === 0 ? 1 : 0);
        const ry = verticalSplit ? regionAreaY + (regionAreaH / n) * idx : regionAreaY;
        const rw = verticalSplit ? Math.max(1, s.width - 2) : Math.max(1, s.width / n - (idx === 0 || idx === n - 1 ? 1 : 0));
        const rh = verticalSplit ? Math.max(1, regionAreaH / n) : Math.max(1, regionAreaH - 1);

        const regLayout = { x: rx, y: ry, width: rw, height: rh };
        if (verticalSplit) {
          if (idx > 0 || reg.name) {
            const sy = idx > 0 ? ry : Math.min(ry + 14, s.y + s.height - 4);
            regLayout.separator = buildSeparator(s.x, sy, s.x + s.width, sy, reg.name);
          }
        } else {
          if (idx > 0) {
            regLayout.separator = buildSeparator(s.x + (s.width / n) * idx, regionAreaY, s.x + (s.width / n) * idx, s.y + s.height, reg.name);
          } else if (reg.name) {
            const sy = Math.min(regionAreaY + 14, s.y + s.height - 4);
            regLayout.separator = buildSeparator(s.x, sy, s.x + s.width / n, sy, reg.name);
          }
        }
        layout.regions[regId] = regLayout;

        const childScope = [];
        for (const child of r.states) addState(child, regId, id, childScope);
        for (const ps of r.pseudostates ?? []) addPseudo(ps, regId, id, childScope);
        for (const tr of r.transitions ?? []) pendingTransitions.push({ tr, scope: childScope });
      });
    }

    return id;
  }

  const rootScope = [];
  for (const s of input.states) addState(s, null, null, rootScope);
  for (const p of input.pseudostates ?? []) addPseudo(p, null, null, rootScope);
  for (const tr of input.transitions) pendingTransitions.push({ tr, scope: rootScope });

  const allVertexIds = model.vertices.map((v) => v.id);
  function resolveEndpoint(rawId, point, scope) {
    if (typeof rawId === 'string' && vertexByRawId.has(rawId)) {
      return vertexByRawId.get(rawId);
    }
    const candidates = scope.length ? scope : allVertexIds;
    const findBest = (ids) => {
      let bestId = null;
      let bestDist = Infinity;
      for (const vid of ids) {
        const d = pointToBoxDistance(point.x, point.y, layout.vertices[vid]);
        if (d < bestDist) {
          bestDist = d;
          bestId = vid;
        }
      }
      return { bestId, bestDist };
    };
    const scoped = findBest(candidates);
    if (scoped.bestId && scoped.bestDist <= 12) return scoped.bestId;
    const global = findBest(allVertexIds);
    return global.bestId && global.bestDist <= scoped.bestDist ? global.bestId : scoped.bestId;
  }

  let inferredCount = 0;
  for (const { tr, scope } of pendingTransitions) {
    if (!tr || typeof tr !== 'object' || !Array.isArray(tr.path) || tr.path.length < 2) {
      throw Error(`Schema 1.0: transition ${tr?.id || '(unnamed)'} needs path with at least two points`);
    }
    for (const pt of tr.path) {
      if (!pt || !num(pt.x) || !num(pt.y)) {
        throw Error(`Schema 1.0: transition ${tr.id || '(unnamed)'} has invalid route point`);
      }
    }
    if (!allVertexIds.length) {
      throw Error('Schema 1.0: cannot resolve transition endpoints without vertices');
    }

    const id = allocId(tr.id, 'tr');
    const source = resolveEndpoint(tr.source, tr.path[0], scope);
    const target = resolveEndpoint(tr.target, tr.path[tr.path.length - 1], scope);
    if (!tr.source || !tr.target) inferredCount++;

    const label = normalizeTransitionLabel(tr);
    const midPt = tr.path[Math.floor(tr.path.length / 2)];
    const d = tr.path.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    model.transitions.push({ id, source, target, label });
    layout.transitions[id] = {
      path: d,
      labelX: num(tr.labelX) ? tr.labelX : midPt.x,
      labelY: num(tr.labelY) ? tr.labelY : midPt.y - 10,
    };
  }

  if (inferredCount > 0) {
    diagnostics.push(`Schema 1.0: inferred missing transition endpoints from path geometry (${inferredCount} transition(s)).`);
  }

  return { model, layout, diagnostics };
}
