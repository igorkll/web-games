/* ============================================================
   Односторонние полиомино (one-sided polyominoes)
   Повороты эквивалентны, отражения — РАЗНЫЕ фигуры
   ============================================================ */

const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];

// Сдвигаем фигуру к (0,0) и сортируем клетки
function normalize(cells) {
  let minR = Infinity, minC = Infinity;
  for (const [r, c] of cells) {
    if (r < minR) minR = r;
    if (c < minC) minC = c;
  }
  return cells
    .map(([r, c]) => [r - minR, c - minC])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

// Поворот на 90° по часовой (в экранных координатах)
function rotate90(cells) {
  return cells.map(([r, c]) => [c, -r]);
}

function cellsKey(cells) {
  return cells.map(([r, c]) => r + ',' + c).join(';');
}

// Канонический ключ: минимум из 4 поворотов (без отражений!)
function rotationKey(cells) {
  let cur = normalize(cells);
  let best = cellsKey(cur);
  for (let i = 0; i < 3; i++) {
    cur = normalize(rotate90(cur));
    const k = cellsKey(cur);
    if (k < best) best = k;
  }
  return best;
}

// Выбор «естественной» ориентации для хранения:
// поворот с наибольшим числом клеток в нижнем ряду, тай-брейк — лексикографически
function chooseOrientation(cells) {
  let cur = normalize(cells);
  let best = cur, bestScore = -1, bestKey = '';
  for (let i = 0; i < 4; i++) {
    const n = normalize(cur);
    const maxRow = Math.max(...n.map(([r]) => r));
    const score = n.filter(([r]) => r === maxRow).length;
    const key = cellsKey(n);
    if (score > bestScore || (score === bestScore && key < bestKey)) {
      best = n; bestScore = score; bestKey = key;
    }
    cur = rotate90(cur);
  }
  return best;
}

// Главный генератор: возвращает массив фигур (массивов клеток [r,c])
function generateOneSidedPolyominoes(n) {
  if (n < 1) return [];
  if (n === 1) return [[[0, 0]]];

  let current = new Map();
  const seed = [[0, 0]];
  current.set(rotationKey(seed), seed);

  for (let size = 1; size < n; size++) {
    const next = new Map();
    for (const cells of current.values()) {
      const occupied = new Set(cells.map(([r, c]) => r + ',' + c));
      for (const [r, c] of cells) {
        for (const [dr, dc] of DIRS) {
          const nr = r + dr, nc = c + dc;
          if (occupied.has(nr + ',' + nc)) continue;
          const newCells = cells.concat([[nr, nc]]);
          const key = rotationKey(newCells);
          if (!next.has(key)) next.set(key, normalize(newCells));
        }
      }
    }
    current = next;
  }

  return [...current.values()].map(chooseOrientation);
}

// Размер квадратной сетки.
// Для O-тетрамино (2×2) используем 4×4, как в вашем примере.
function computeGridSize(w, h) {
  const size = Math.max(w, h);
  return size === 2 ? 4 : size;
}

// Вставка фигуры в квадратную сетку с корректным центрированием:
// чётный размер → ceil, нечётный → floor (совпадает с вашими примерами)
function padToGrid(cells, size) {
  const h = Math.max(...cells.map(([r]) => r)) + 1;
  const w = Math.max(...cells.map(([, c]) => c)) + 1;
  const isEven = size % 2 === 0;
  const offY = isEven ? Math.ceil((size - h) / 2) : Math.floor((size - h) / 2);
  const offX = isEven ? Math.ceil((size - w) / 2) : Math.floor((size - w) / 2);

  const grid = Array.from({ length: size }, () => Array(size).fill(0));
  for (const [r, c] of cells) grid[r + offY][c + offX] = 1;
  return grid;
}

// Публичная функция: массив 2D-сеток для n клеток
export function buildFigures(n) {
  return generateOneSidedPolyominoes(n).map(cells => {
    const h = Math.max(...cells.map(([r]) => r)) + 1;
    const w = Math.max(...cells.map(([, c]) => c)) + 1;
    return padToGrid(cells, computeGridSize(w, h));
  });
}
