// Máy cờ dự phòng chạy trong Web Worker (một luồng): tìm kiếm sâu dần theo thời gian,
// bảng chuyển vị, null-move, nước sát thủ, lịch sử, giảm độ sâu nước muộn, tìm kiếm tĩnh.
// Nhận: {id, board: [90 ký tự], side: 'r'|'b', ms, skill, hist: [chuỗi bàn cờ]}.
// Gửi: {id, info:{depth,cp,mate,pv,best}} sau mỗi độ sâu và {id, done:{...}} khi xong.
'use strict';
const K = 1, A = 2, B = 3, N = 4, R = 5, C = 6, P = 7;
const CODE = { K, A, B, N, R, C, P };
const VAL = [0, 0, 200, 200, 400, 900, 450, 100];
const MATE = 30000;
const T = (rows) => rows.flat();
const PST = [
  null,
  T([[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,-8,-8,-8,0,0,0],[0,0,0,-4,-4,-4,0,0,0],[0,0,0,2,8,2,0,0,0]]),
  T([[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,6,0,0,0,0],[0,0,0,2,0,2,0,0,0]]),
  T([[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,-2,0,0,0,-2,0,0],[0,0,0,0,0,0,0,0,0],[-2,0,0,0,6,0,0,0,-2],[0,0,0,0,0,0,0,0,0],[0,0,2,0,0,0,2,0,0]]),
  T([[4,8,16,12,4,12,16,8,4],[4,10,28,16,8,16,28,10,4],[12,14,16,20,18,20,16,14,12],[8,24,18,24,20,24,18,24,8],[6,16,14,18,16,18,14,16,6],[4,12,16,14,12,14,16,12,4],[2,6,8,6,10,6,8,6,2],[4,2,8,8,4,8,8,2,4],[0,2,4,4,-2,4,4,2,0],[0,-4,0,0,0,0,0,-4,0]]),
  T([[14,14,12,18,16,18,12,14,14],[16,20,18,24,26,24,18,20,16],[12,12,12,18,18,18,12,12,12],[12,18,16,22,22,22,16,18,12],[12,14,12,18,18,18,12,14,12],[12,16,14,20,20,20,14,16,12],[6,10,8,14,14,14,8,10,6],[4,8,6,14,12,14,6,8,4],[8,4,8,16,8,16,8,4,8],[-2,10,6,14,12,14,6,10,-2]]),
  T([[6,4,0,-10,-12,-10,0,4,6],[2,2,0,-4,-14,-4,0,2,2],[2,2,0,-10,-8,-10,0,2,2],[0,0,-2,4,10,4,-2,0,0],[0,0,0,2,8,2,0,0,0],[-2,0,4,2,6,2,4,0,-2],[0,0,0,2,4,2,0,0,0],[4,0,8,6,10,6,8,0,4],[0,2,4,6,6,6,4,2,0],[0,0,2,6,6,6,2,0,0]]),
  T([[0,3,6,9,12,9,6,3,0],[18,36,56,80,120,80,56,36,18],[14,26,42,60,80,60,42,26,14],[10,20,30,34,40,34,30,20,10],[6,12,18,18,20,18,18,12,6],[2,0,8,0,8,0,8,0,2],[0,0,-2,0,4,0,-2,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]])
];
// Điểm của quân p (có dấu) ở ô i, tính theo góc nhìn Đỏ
const ROW = new Int8Array(90), COL = new Int8Array(90);
for (let i = 0; i < 90; i++) { ROW[i] = (i / 9) | 0; COL[i] = i % 9; }
const pv = (p, i) => p > 0 ? VAL[p] + PST[p][i] : -(VAL[-p] + PST[-p][(9 - ROW[i]) * 9 + COL[i]]);

// Zobrist
let seed = 0x2545F491;
const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
const Z1 = [], Z2 = [];
for (let p = 0; p < 15; p++) { Z1.push(new Int32Array(90)); Z2.push(new Int32Array(90)); for (let i = 0; i < 90; i++) { Z1[p][i] = rnd(); Z2[p][i] = rnd(); } }
const ZS1 = rnd(), ZS2 = rnd();
const zi = p => p + 7;

const bd = new Int8Array(90);
let side = 1, h1 = 0, h2 = 0, score = 0, kr = 0, kb = 0;

const inPal = (r, c, s) => c >= 3 && c <= 5 && (s > 0 ? r >= 7 && r <= 9 : r >= 0 && r <= 2);
const own = (r, s) => s > 0 ? r >= 5 : r <= 4;
const on = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9;
const D4 = [[-1, 0], [1, 0], [0, -1], [0, 1]], DG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const NJ = [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]];

function attacked(sq, by) {
  const r = ROW[sq], c = COL[sq];
  for (let d = 0; d < 4; d++) {
    const dr = D4[d][0], dc = D4[d][1];
    let rr = r + dr, cc = c + dc, seen = 0, dist = 1;
    while (rr >= 0 && rr < 10 && cc >= 0 && cc < 9) {
      const p = bd[rr * 9 + cc];
      if (p) {
        if (!seen) {
          if (p * by > 0) {
            const t = p * by;
            if (t === R) return true;
            if (t === K && ((dc === 0 && Math.abs(bd[sq]) === K) || (dist === 1 && inPal(r, c, by)))) return true;
          }
          seen = 1;
        } else { if (p === C * by) return true; break; }
      }
      rr += dr; cc += dc; dist++;
    }
  }
  const pw = P * by;
  if (by > 0) { if (r + 1 < 10 && bd[sq + 9] === pw) return true; if (r <= 4 && ((c > 0 && bd[sq - 1] === pw) || (c < 8 && bd[sq + 1] === pw))) return true; }
  else { if (r - 1 >= 0 && bd[sq - 9] === pw) return true; if (r >= 5 && ((c > 0 && bd[sq - 1] === pw) || (c < 8 && bd[sq + 1] === pw))) return true; }
  const nn = N * by;
  for (let k = 0; k < 8; k++) {
    const a = NJ[k][0], b = NJ[k][1], hr = r - a, hc = c - b;
    if (!on(hr, hc) || bd[hr * 9 + hc] !== nn) continue;
    const lr = (a === 2 || a === -2) ? hr + a / 2 : hr, lc = (a === 2 || a === -2) ? hc : hc + b / 2;
    if (!bd[lr * 9 + lc]) return true;
  }
  if (inPal(r, c, by)) for (let k = 0; k < 4; k++) { const rr = r + DG[k][0], cc = c + DG[k][1]; if (on(rr, cc) && bd[rr * 9 + cc] === A * by) return true; }
  if (own(r, by)) for (let k = 0; k < 4; k++) {
    const er = r + 2 * DG[k][0], ec = c + 2 * DG[k][1];
    if (on(er, ec) && bd[er * 9 + ec] === B * by && !bd[(r + DG[k][0]) * 9 + c + DG[k][1]]) return true;
  }
  return false;
}
const inCheck = s => attacked(s > 0 ? kr : kb, -s);

function gen(s, out, capsOnly) {
  let n = 0;
  const add = (f, t) => { const q = bd[t]; if (q * s > 0) return; if (capsOnly && !q) return; out[n++] = (f << 7) | t; };
  for (let i = 0; i < 90; i++) {
    const p = bd[i] * s;
    if (p <= 0) continue;
    const r = ROW[i], c = COL[i];
    switch (p) {
      case K: for (let d = 0; d < 4; d++) { const rr = r + D4[d][0], cc = c + D4[d][1]; if (inPal(rr, cc, s)) add(i, rr * 9 + cc); } break;
      case A: for (let d = 0; d < 4; d++) { const rr = r + DG[d][0], cc = c + DG[d][1]; if (inPal(rr, cc, s)) add(i, rr * 9 + cc); } break;
      case B: for (let d = 0; d < 4; d++) {
        const rr = r + 2 * DG[d][0], cc = c + 2 * DG[d][1];
        if (on(rr, cc) && own(rr, s) && !bd[(r + DG[d][0]) * 9 + c + DG[d][1]]) add(i, rr * 9 + cc);
      } break;
      case N: for (let k = 0; k < 8; k++) {
        const a = NJ[k][0], b = NJ[k][1], rr = r + a, cc = c + b;
        if (!on(rr, cc)) continue;
        const lr = (a === 2 || a === -2) ? r + a / 2 : r, lc = (a === 2 || a === -2) ? c : c + b / 2;
        if (!bd[lr * 9 + lc]) add(i, rr * 9 + cc);
      } break;
      case R: case C: for (let d = 0; d < 4; d++) {
        const dr = D4[d][0], dc = D4[d][1];
        let rr = r + dr, cc = c + dc, scr = false;
        while (rr >= 0 && rr < 10 && cc >= 0 && cc < 9) {
          const t = rr * 9 + cc, q = bd[t];
          if (p === R) { if (!q) { if (!capsOnly) out[n++] = (i << 7) | t; } else { if (q * s < 0) out[n++] = (i << 7) | t; break; } }
          else if (!scr) { if (!q) { if (!capsOnly) out[n++] = (i << 7) | t; } else scr = true; }
          else if (q) { if (q * s < 0) out[n++] = (i << 7) | t; break; }
          rr += dr; cc += dc;
        }
      } break;
      case P: {
        const f = s > 0 ? -1 : 1;
        if (on(r + f, c)) add(i, (r + f) * 9 + c);
        if (!own(r, s)) { if (c > 0) add(i, i - 1); if (c < 8) add(i, i + 1); }
      } break;
    }
  }
  return n;
}

function make(m) {
  const f = m >> 7, t = m & 127, p = bd[f], q = bd[t];
  h1 ^= Z1[zi(p)][f] ^ Z1[zi(p)][t] ^ ZS1; h2 ^= Z2[zi(p)][f] ^ Z2[zi(p)][t] ^ ZS2;
  score += pv(p, t) - pv(p, f);
  if (q) { h1 ^= Z1[zi(q)][t]; h2 ^= Z2[zi(q)][t]; score -= pv(q, t); }
  bd[t] = p; bd[f] = 0;
  if (p === K) kr = t; else if (p === -K) kb = t;
  side = -side;
  return q;
}
function unmake(m, q) {
  const f = m >> 7, t = m & 127, p = bd[t];
  side = -side;
  bd[f] = p; bd[t] = q;
  if (p === K) kr = f; else if (p === -K) kb = f;
  h1 ^= Z1[zi(p)][f] ^ Z1[zi(p)][t] ^ ZS1; h2 ^= Z2[zi(p)][f] ^ Z2[zi(p)][t] ^ ZS2;
  score -= pv(p, t) - pv(p, f);
  if (q) { h1 ^= Z1[zi(q)][t]; h2 ^= Z2[zi(q)][t]; score += pv(q, t); }
}

// Bảng chuyển vị
const TB = 20, TS = 1 << TB, TM = TS - 1;
const tKey = new Int32Array(TS), tMove = new Int32Array(TS), tScore = new Int32Array(TS), tDepth = new Int8Array(TS), tFlag = new Int8Array(TS);
const EXACT = 1, LOWER = 2, UPPER = 3;
const toTT = (v, ply) => v > MATE - 500 ? v + ply : v < -MATE + 500 ? v - ply : v;
const fromTT = (v, ply) => v > MATE - 500 ? v - ply : v < -MATE + 500 ? v + ply : v;

const MAXP = 128;
const moveBuf = Array.from({ length: MAXP }, () => new Int32Array(160));
const scoreBuf = Array.from({ length: MAXP }, () => new Int32Array(160));
const killers = Array.from({ length: MAXP }, () => new Int32Array(2));
const history = new Int32Array(90 * 128);
const repStack = new Int32Array(1024);
let repN = 0, nodes = 0, deadline = 0, stopped = false;

const nonPawn = s => { let v = 0; for (let i = 0; i < 90; i++) { const p = bd[i] * s; if (p === R || p === C || p === N) v += VAL[p]; } return v; };

function qs(alpha, beta, ply) {
  if ((++nodes & 2047) === 0 && Date.now() > deadline) stopped = true;
  if (stopped) return 0;
  const stand = score * side;
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (ply >= MAXP - 2) return alpha;
  const mv = moveBuf[ply], sc = scoreBuf[ply];
  const n = gen(side, mv, true);
  for (let i = 0; i < n; i++) { const f = mv[i] >> 7, t = mv[i] & 127; sc[i] = VAL[Math.abs(bd[t])] * 16 - VAL[Math.abs(bd[f])] / 16 + (Math.abs(bd[t]) === K ? 99999 : 0); }
  for (let i = 0; i < n; i++) {
    let bi = i; for (let j = i + 1; j < n; j++) if (sc[j] > sc[bi]) bi = j;
    const m = mv[bi]; mv[bi] = mv[i]; mv[i] = m; const s0 = sc[bi]; sc[bi] = sc[i]; sc[i] = s0;
    const q = make(m);
    if (inCheck(-side)) { unmake(m, q); continue; }
    const v = -qs(-beta, -alpha, ply + 1);
    unmake(m, q);
    if (stopped) return 0;
    if (v > alpha) { alpha = v; if (alpha >= beta) return alpha; }
  }
  return alpha;
}

function search(depth, alpha, beta, ply, nullOk) {
  if ((++nodes & 2047) === 0 && Date.now() > deadline) stopped = true;
  if (stopped) return 0;
  if (ply > 0) {
    for (let i = repN - 2; i >= 0 && i >= repN - 100; i -= 2) if (repStack[i] === h1) return 0;
  }
  const chk = inCheck(side);
  if (chk) depth++;
  if (depth <= 0) return qs(alpha, beta, ply);
  if (ply >= MAXP - 2) return score * side;
  const idx = h1 & TM;
  let ttm = 0;
  if (tKey[idx] === h2) {
    ttm = tMove[idx];
    if (ply > 0 && tDepth[idx] >= depth) {
      const v = fromTT(tScore[idx], ply), fl = tFlag[idx];
      if (fl === EXACT || (fl === LOWER && v >= beta) || (fl === UPPER && v <= alpha)) return v;
    }
  }
  const pvNode = beta - alpha > 1;
  if (nullOk && !pvNode && !chk && depth >= 3 && beta < MATE - 500 && nonPawn(side) >= 1300 && score * side >= beta) {
    side = -side; h1 ^= ZS1; h2 ^= ZS2;
    repStack[repN++] = h1;
    const v = -search(depth - 3, -beta, -beta + 1, ply + 1, false);
    repN--; side = -side; h1 ^= ZS1; h2 ^= ZS2;
    if (stopped) return 0;
    if (v >= beta) return beta;
  }
  const mv = moveBuf[ply], sc = scoreBuf[ply];
  const n = gen(side, mv, false);
  const k0 = killers[ply][0], k1 = killers[ply][1];
  for (let i = 0; i < n; i++) {
    const m = mv[i], f = m >> 7, t = m & 127, q = bd[t];
    sc[i] = m === ttm ? 1 << 30 : q ? (1 << 28) + VAL[Math.abs(q)] * 16 - VAL[Math.abs(bd[f])] / 16 : m === k0 ? (1 << 27) : m === k1 ? (1 << 27) - 1 : history[f * 128 + t];
  }
  let best = -MATE, bestM = 0, legal = 0, a0 = alpha;
  repStack[repN++] = h1;
  for (let i = 0; i < n; i++) {
    let bi = i; for (let j = i + 1; j < n; j++) if (sc[j] > sc[bi]) bi = j;
    const m = mv[bi]; mv[bi] = mv[i]; mv[i] = m; const s0 = sc[bi]; sc[bi] = sc[i]; sc[i] = s0;
    const q = make(m);
    if (inCheck(-side)) { unmake(m, q); continue; }
    legal++;
    let v;
    if (legal === 1) v = -search(depth - 1, -beta, -alpha, ply + 1, true);
    else {
      let red = 0;
      if (depth >= 3 && !chk && !q && legal > 4 && s0 < (1 << 27) - 1) red = legal > 12 ? 2 : 1;
      v = -search(depth - 1 - red, -alpha - 1, -alpha, ply + 1, true);
      if (v > alpha && red) v = -search(depth - 1, -alpha - 1, -alpha, ply + 1, true);
      if (v > alpha && v < beta) v = -search(depth - 1, -beta, -alpha, ply + 1, true);
    }
    unmake(m, q);
    if (stopped) { repN--; return 0; }
    if (v > best) { best = v; bestM = m; }
    if (v > alpha) {
      alpha = v;
      if (alpha >= beta) {
        if (!q) {
          if (killers[ply][0] !== m) { killers[ply][1] = killers[ply][0]; killers[ply][0] = m; }
          history[(m >> 7) * 128 + (m & 127)] += depth * depth;
        }
        break;
      }
    }
  }
  repN--;
  if (!legal) return -MATE + ply;
  tKey[idx] = h2; tMove[idx] = bestM; tScore[idx] = toTT(best, ply); tDepth[idx] = depth;
  tFlag[idx] = best >= beta ? LOWER : best > a0 ? EXACT : UPPER;
  return best;
}

function pvFromTT(first, max) {
  const out = [], undo = [];
  let m = first;
  while (m && out.length < max) {
    const f = m >> 7, t = m & 127;
    if (!bd[f] || bd[f] * side <= 0) break;
    const q = make(m);
    if (inCheck(-side)) { unmake(m, q); break; }
    out.push(m); undo.push([m, q]);
    const idx = h1 & TM;
    m = tKey[idx] === h2 ? tMove[idx] : 0;
  }
  for (let i = undo.length - 1; i >= 0; i--) unmake(undo[i][0], undo[i][1]);
  return out;
}

const SQ = i => 'abcdefghi'[i % 9] + (10 - ((i / 9) | 0));
const U = m => SQ(m >> 7) + SQ(m & 127);

function setup(board, s, hist) {
  h1 = 0; h2 = 0; score = 0;
  for (let i = 0; i < 90; i++) {
    const ch = board[i];
    let p = 0;
    if (ch) { p = CODE[ch.toUpperCase()]; if (ch !== ch.toUpperCase()) p = -p; }
    bd[i] = p;
    if (p) { h1 ^= Z1[zi(p)][i]; h2 ^= Z2[zi(p)][i]; score += pv(p, i); }
    if (p === K) kr = i; else if (p === -K) kb = i;
  }
  side = s === 'r' ? 1 : -1;
  if (side < 0) { h1 ^= ZS1; h2 ^= ZS2; }
  repN = 0;
  for (const hb of hist || []) {
    // hb: [chuỗi 90 ký tự, bên đi]; tính khóa h1 của các thế trước để nhận biết lặp lại
    let x = 0;
    for (let i = 0; i < 90; i++) { const ch = hb[0][i]; if (ch !== '.') { let p = CODE[ch.toUpperCase()]; if (ch !== ch.toUpperCase()) p = -p; x ^= Z1[zi(p)][i]; } }
    if (hb[1] === 'b') x ^= ZS1;
    repStack[repN++] = x;
  }
}

function think(msg) {
  setup(msg.board, msg.side, msg.hist);
  history.fill(0);
  for (const k of killers) k.fill(0);
  nodes = 0; stopped = false;
  const start = Date.now();
  deadline = start + (msg.ms || 1000);
  const skill = msg.skill ?? 20;
  const maxDepth = skill >= 20 ? 64 : skill >= 11 ? 5 : skill >= 5 ? 3 : 1;
  const noise = skill >= 20 ? 0 : skill >= 11 ? 20 : skill >= 5 ? 50 : 150;
  // Nước hợp lệ ở gốc
  const rm = [], n = gen(side, moveBuf[0], false);
  for (let i = 0; i < n; i++) { const m = moveBuf[0][i], q = make(m); if (!inCheck(-side)) rm.push(m); unmake(m, q); }
  if (!rm.length) return { best: null, cp: -MATE, mate: 0, pv: [], depth: 0 };
  let res = null;
  for (let d = 1; d <= maxDepth; d++) {
    let alpha = -MATE - 1, bestM = 0, bestV = -MATE - 1;
    const scored = [];
    repStack[repN++] = h1;
    for (let i = 0; i < rm.length; i++) {
      const m = rm[i], q = make(m);
      let v;
      if (noise) v = -search(d - 1, -MATE - 1, MATE + 1, 1, true) + Math.round((Math.random() * 2 - 1) * noise);
      else if (i === 0) v = -search(d - 1, -MATE - 1, MATE + 1, 1, true);
      else { v = -search(d - 1, -alpha - 1, -alpha, 1, true); if (v > alpha && !stopped) v = -search(d - 1, -MATE - 1, -alpha, 1, true); }
      unmake(m, q);
      if (stopped) break;
      scored.push([m, v]);
      if (v > bestV) { bestV = v; bestM = m; }
      if (v > alpha) alpha = v;
    }
    repN--;
    if (stopped && !scored.length) break;
    if (stopped && res && bestV < res.cp) break;
    // Sắp lại nước gốc: nước tốt nhất lên đầu
    const order = new Map(scored.map(([m, v]) => [m, v]));
    rm.sort((x, y) => (order.get(y) ?? -1e9) - (order.get(x) ?? -1e9));
    const line = pvFromTT(bestM, 12);
    if (!line.length || line[0] !== bestM) line.unshift(bestM);
    const mate = Math.abs(bestV) > MATE - 500 ? (bestV > 0 ? Math.ceil((MATE - bestV) / 2) : -Math.ceil((MATE + bestV) / 2)) : null;
    res = { best: U(bestM), cp: mate == null ? bestV : (mate > 0 ? 20000 - mate : -20000 - mate), mate, pv: line.map(U), depth: d };
    postMessage({ id: msg.id, info: res });
    if (stopped || Date.now() > deadline || (mate != null && mate > 0 && d > 2 * mate + 2)) break;
    if (rm.length === 1 && d >= 2) break;
  }
  return res;
}

onmessage = e => {
  const msg = e.data;
  const r = think(msg);
  postMessage({ id: msg.id, done: r });
};
