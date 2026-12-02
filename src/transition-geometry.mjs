// 回傳點到 SVG 主要外框的距離，單位為圖表座標。略過沒有封閉外框的符號。
function boundaryDistance(point, shape, kind) {
  if (shape.localName === 'circle') {
    const x = shape.cx.baseVal.value;
    const y = shape.cy.baseVal.value;
    return Math.abs(Math.hypot(point.x - x, point.y - y) - shape.r.baseVal.value);
  }
  if (shape.localName !== 'rect' && kind !== 'choice') return Infinity;

  const box = shape.getBBox();
  const halfWidth = box.width / 2;
  const halfHeight = box.height / 2;
  const dx = Math.abs(point.x - box.x - halfWidth);
  const dy = Math.abs(point.y - box.y - halfHeight);
  if (kind === 'choice') {
    // 利用菱形對稱性，將點投影到第一象限的邊，並限制在線段內。
    const length = halfWidth ** 2 + halfHeight ** 2;
    const ratio = Math.min(1, Math.max(0, ((halfWidth - dx) * halfWidth + dy * halfHeight) / length));
    return Math.hypot(dx - halfWidth * (1 - ratio), dy - halfHeight * ratio);
  }

  // 圓角矩形的直線邊與圓弧使用同一個有號距離公式。
  const radius = Math.min(shape.rx.baseVal.value, halfWidth, halfHeight);
  const x = dx - halfWidth + radius;
  const y = dy - halfHeight + radius;
  return Math.abs(Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - radius);
}

// 用瀏覽器解析後的路徑端點檢查外部座標。回傳診斷；路徑與模型均維持原值。
export function transitionEndpointDiagnostics(svg, model) {
  const warnings = [];
  const vertices = new Map([...svg.querySelectorAll('[data-vertex]')].map(node => [node.dataset.vertex, node]));
  const paths = new Map([...svg.querySelectorAll('[data-transition]')].map(node => [node.dataset.transition, node.firstElementChild]));
  for (const {id, source, target} of model.transitions) {
    const path = paths.get(id);
    const length = path.getTotalLength();
    for (const [side, vertexId, offset] of [['source', source, 0], ['target', target, length]]) {
      const vertex = vertices.get(vertexId);
      const kind = vertex.dataset.kind;
      if (kind === 'terminate') continue;
      // 允許 2 個 SVG 單位，吸收筆畫寬度與供應座標的捨入差。
      if (boundaryDistance(path.getPointAtLength(offset), vertex.firstElementChild, kind) > 2) {
        warnings.push(`Layout: transition ${id} ${side} endpoint off boundary: ${vertexId}`);
      }
    }
  }
  return warnings;
}
