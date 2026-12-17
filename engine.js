// Luật cờ tướng, sinh nước đi và máy tính đánh cờ.
// Bàn cờ: mảng 90 ô, ô = hàng*9 + cột. Hàng 0 ở trên (Đen), hàng 9 ở dưới (Đỏ).
// Quân Đỏ viết hoa, quân Đen viết thường: K Tướng, A Sĩ, B Tượng, N Mã, R Xe, C Pháo, P Tốt.
(function (root) {
  const isRed = p => p >= 'A' && p <= 'Z';
  const opp = s => (s === 'r' ? 'b' : 'r');
  const mine = (p, s) => !!p && isRed(p) === (s === 'r');
  const V = { K: 0, A: 200, B: 200, N: 400, R: 900, C: 450, P: 100 };
  const val = p => (p.toUpperCase() === 'K' ? 10000 : V[p.toUpperCase()]);
  const D4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const DG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const NJ = [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [1, -2], [-1, 2], [1, 2]];
  const MATE = 100000;
  const on = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9;
  const inPal = (r, c, s) => c >= 3 && c <= 5 && (s === 'r' ? r >= 7 : r <= 2);
  const ownHalf = (r, s) => (s === 'r' ? r >= 5 : r <= 4);

  const START = 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR';
  function parse(f) {
    const b = [];
    for (const row of f.split('/')) for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push(''); else b.push(ch);
    }
    return b;
  }
  function place(list) { const b = Array(90).fill(''); for (const [p, r, c] of list) b[r * 9 + c] = p; return b; }
  const enc = b => b.map(p => p || '.').join('');
  const dec = s => [...s].map(ch => (ch === '.' ? '' : ch));

  function gen(b, s) {
    const m = [];
    for (let i = 0; i < 90; i++) {
      const p = b[i];
      if (!mine(p, s)) continue;
      const r = (i / 9) | 0, c = i % 9, t = p.toUpperCase();
      const add = (r2, c2) => { if (!on(r2, c2)) return; const q = b[r2 * 9 + c2]; if (!q || !mine(q, s)) m.push([i, r2 * 9 + c2]); };
      if (t === 'K') { for (const [dr, dc] of D4) if (inPal(r + dr, c + dc, s)) add(r + dr, c + dc); }
      else if (t === 'A') { for (const [dr, dc] of DG) if (inPal(r + dr, c + dc, s)) add(r + dr, c + dc); }
      else if (t === 'B') {
        for (const [dr, dc] of DG) {
          const r2 = r + 2 * dr, c2 = c + 2 * dc;
          if (on(r2, c2) && ownHalf(r2, s) && !b[(r + dr) * 9 + c + dc]) add(r2, c2);
        }
      } else if (t === 'N') {
        for (const [dr, dc] of NJ) {
          const lr = Math.abs(dr) === 2 ? r + dr / 2 : r, lc = Math.abs(dr) === 2 ? c : c + dc / 2;
          if (on(r + dr, c + dc) && !b[lr * 9 + lc]) add(r + dr, c + dc);
        }
      } else if (t === 'R' || t === 'C') {
        for (const [dr, dc] of D4) {
          let rr = r + dr, cc = c + dc, screen = false;
          while (on(rr, cc)) {
            const q = b[rr * 9 + cc];
            if (t === 'R') {
              if (!q) m.push([i, rr * 9 + cc]);
              else { if (!mine(q, s)) m.push([i, rr * 9 + cc]); break; }
            } else if (!screen) {
              if (!q) m.push([i, rr * 9 + cc]); else screen = true;
            } else if (q) { if (!mine(q, s)) m.push([i, rr * 9 + cc]); break; }
            rr += dr; cc += dc;
          }
        }
      } else if (t === 'P') {
        const f = s === 'r' ? -1 : 1;
        add(r + f, c);
        if (!ownHalf(r, s)) { add(r, c - 1); add(r, c + 1); }
      }
    }
    return m;
  }

  // Ô sq có bị bên `by` tấn công không (kể cả luật lộ mặt tướng khi sq là Tướng).
  function attacked(b, sq, by) {
    const r = (sq / 9) | 0, c = sq % 9, R = by === 'r';
    const is = (rr, cc, t) => { if (!on(rr, cc)) return false; const p = b[rr * 9 + cc]; return !!p && isRed(p) === R && p.toUpperCase() === t; };
    const target = b[sq];
    for (const [dr, dc] of D4) {
      let rr = r + dr, cc = c + dc, seen = false, dist = 1;
      while (on(rr, cc)) {
        const p = b[rr * 9 + cc];
        if (p) {
          if (!seen) {
            if (isRed(p) === R) {
              const t = p.toUpperCase();
              if (t === 'R') return true;
              if (t === 'K' && ((dc === 0 && target && target.toUpperCase() === 'K') || (dist === 1 && inPal(r, c, by)))) return true;
            }
            seen = true;
          } else { if (isRed(p) === R && p.toUpperCase() === 'C') return true; break; }
        }
        rr += dr; cc += dc; dist++;
      }
    }
    if (R) { if (is(r + 1, c, 'P')) return true; if (r <= 4 && (is(r, c - 1, 'P') || is(r, c + 1, 'P'))) return true; }
    else { if (is(r - 1, c, 'P')) return true; if (r >= 5 && (is(r, c - 1, 'P') || is(r, c + 1, 'P'))) return true; }
    for (const [a, d] of NJ) {
      const hr = r - a, hc = c - d;
      if (!is(hr, hc, 'N')) continue;
      const lr = Math.abs(a) === 2 ? hr + a / 2 : hr, lc = Math.abs(a) === 2 ? hc : hc + d / 2;
      if (!b[lr * 9 + lc]) return true;
    }
    if (inPal(r, c, by)) for (const [dr, dc] of DG) if (is(r + dr, c + dc, 'A')) return true;
    if (ownHalf(r, by)) for (const [dr, dc] of DG) if (on(r + dr, c + dc) && !b[(r + dr) * 9 + c + dc] && is(r + 2 * dr, c + 2 * dc, 'B')) return true;
    return false;
  }

  const kingSq = (b, s) => b.indexOf(s === 'r' ? 'K' : 'k');
  const inCheck = (b, s) => { const k = kingSq(b, s); return k < 0 || attacked(b, k, opp(s)); };
  const make = (b, m) => { const n = b.slice(); n[m[1]] = n[m[0]]; n[m[0]] = ''; return n; };
  const legal = (b, s) => gen(b, s).filter(m => !inCheck(make(b, m), s));

  function evalB(b) {
    let s = 0;
    for (let i = 0; i < 90; i++) {
      const p = b[i];
      if (!p) continue;
      const t = p.toUpperCase(), red = isRed(p), r = (i / 9) | 0, c = i % 9, adv = red ? 9 - r : r;
      let v = V[t];
      if (t === 'P') {
        if (adv >= 5) { v += 90; if (adv >= 7 && c >= 3 && c <= 5) v += 40; if (adv === 9) v -= 70; }
      } else if (t === 'N') v += 12 - 3 * Math.abs(c - 4) + adv * 4;
      else if (t === 'C') v += 10 - 2 * Math.abs(c - 4);
      else if (t === 'R') v += adv > 0 ? 15 : 0;
      s += red ? v : -v;
    }
    return s;
  }

  function order(b, ms) {
    return ms.map(m => [m, b[m[1]] ? val(b[m[1]]) * 10 - val(b[m[0]]) / 100 : 0])
      .sort((x, y) => y[1] - x[1]).map(x => x[0]);
  }

  function qs(b, a, be, s, d) {
    const st = (s === 'r' ? 1 : -1) * evalB(b);
    if (st >= be) return st;
    if (st > a) a = st;
    if (d > 5) return a;
    for (const [f, t] of order(b, gen(b, s).filter(m => b[m[1]]))) {
      const p = b[f], cap = b[t];
      b[t] = p; b[f] = '';
      if (inCheck(b, s)) { b[f] = p; b[t] = cap; continue; }
      const v = -qs(b, -be, -a, opp(s), d + 1);
      b[f] = p; b[t] = cap;
      if (v > a) { a = v; if (a >= be) return a; }
    }
    return a;
  }

  function ab(b, d, a, be, s, ply) {
    if (d <= 0) return qs(b, a, be, s, 0);
    let any = false;
    for (const [f, t] of order(b, gen(b, s))) {
      const p = b[f], cap = b[t];
      b[t] = p; b[f] = '';
      if (inCheck(b, s)) { b[f] = p; b[t] = cap; continue; }
      any = true;
      const v = -ab(b, d - 1, -be, -a, opp(s), ply + 1);
      b[f] = p; b[t] = cap;
      if (v > a) { a = v; if (a >= be) return a; }
    }
    return any ? a : -MATE + ply;
  }

  // Tìm nước tốt nhất cho bên s. noise: độ ngẫu nhiên (cho mức Dễ).
  function best(b0, s, depth, noise = 0) {
    const b = b0.slice();
    const ms = legal(b, s);
    for (let i = ms.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [ms[i], ms[j]] = [ms[j], ms[i]]; }
    let bm = null, bv = -Infinity, a = -Infinity;
    for (const m of order(b, ms)) {
      const [f, t] = m, p = b[f], cap = b[t];
      b[t] = p; b[f] = '';
      let v = -ab(b, depth - 1, -Infinity, noise ? Infinity : -a, opp(s), 1);
      b[f] = p; b[t] = cap;
      if (noise) v += (Math.random() * 2 - 1) * noise;
      if (v > bv) { bv = v; bm = m; }
      if (v > a) a = v;
    }
    return { m: bm, v: bm ? bv : -MATE };
  }

  // Quân ở ô sq (thuộc bên s) đang bị dọa: bị tấn công mà không được bảo vệ, hoặc kẻ tấn công rẻ hơn.
  function threatened(b, sq, s) {
    const p = b[sq];
    if (!p || p.toUpperCase() === 'K') return false;
    const o = opp(s);
    const atk = gen(b, o).filter(m => m[1] === sq && !inCheck(make(b, m), o));
    if (!atk.length) return false;
    if (!attacked(b, sq, s)) return true;
    return Math.min(...atk.map(m => val(b[m[0]]))) < val(p);
  }

  const LET = { K: 'Tg', A: 'S', B: 'T', N: 'M', R: 'X', C: 'P', P: 'B' };
  const NAME = { K: 'Tướng', A: 'Sĩ', B: 'Tượng', N: 'Mã', R: 'Xe', C: 'Pháo', P: 'Tốt' };

  // Ký hiệu kiểu Việt Nam: P2-5, M8.7, X1/2 … (. tiến, / thoái, - bình)
  function nota(b, f, t) {
    const p = b[f], red = isRed(p), T = p.toUpperCase();
    const fr = (f / 9) | 0, fc = f % 9, tr = (t / 9) | 0, tc = t % 9;
    const file = c => (red ? 9 - c : c + 1);
    let tag = file(fc);
    const others = [];
    for (let r = 0; r < 10; r++) if (r !== fr && b[r * 9 + fc] === p) others.push(r);
    if (others.length && T !== 'K' && T !== 'A' && T !== 'B') {
      const front = red ? others.every(r => r > fr) : others.every(r => r < fr);
      tag = front ? 't' : 's';
    }
    let act, num;
    if (fr === tr) { act = '-'; num = file(tc); }
    else { act = (red ? tr < fr : tr > fr) ? '.' : '/'; num = 'NAB'.includes(T) ? file(tc) : Math.abs(tr - fr); }
    return LET[T] + tag + act + num;
  }


  const HANP = { K: '帥', A: '仕', B: '相', N: '傌', R: '俥', C: '炮', P: '兵', k: '將', a: '士', b: '象', n: '馬', r: '車', c: '砲', p: '卒' };
  const CNUM = '一二三四五六七八九';
  // Ký hiệu truyền thống: [chữ Hán, cách đọc tiếng Việt], ví dụ ['炮二平五', 'Pháo 2 bình 5']
  function notaCN(b, f, t) {
    const p = b[f], red = isRed(p), T = p.toUpperCase();
    const fr = (f / 9) | 0, fc = f % 9, tr = (t / 9) | 0, tc = t % 9;
    const file = c => (red ? 9 - c : c + 1), num = n => (red ? CNUM[n - 1] : String(n));
    const others = [];
    for (let r = 0; r < 10; r++) if (r !== fr && b[r * 9 + fc] === p) others.push(r);
    let head = HANP[p] + num(file(fc)), vh = NAME[T] + ' ' + file(fc);
    if (others.length && T !== 'K' && T !== 'A' && T !== 'B') {
      const front = red ? others.every(r => r > fr) : others.every(r => r < fr);
      head = (front ? '前' : '後') + HANP[p]; vh = NAME[T] + (front ? ' trước' : ' sau');
    }
    let a, va, n;
    if (fr === tr) { a = '平'; va = 'bình'; n = file(tc); }
    else {
      const fw = red ? tr < fr : tr > fr;
      a = fw ? '進' : '退'; va = fw ? 'tấn' : 'thoái';
      n = 'NAB'.includes(T) ? file(tc) : Math.abs(tr - fr);
    }
    return [head + a + num(n), `${vh} ${va} ${n}`];
  }

  function words(b, f, t) {
    const p = b[f], red = isRed(p), T = p.toUpperCase();
    const fr = (f / 9) | 0, tr = (t / 9) | 0, tc = t % 9;
    const file = red ? 9 - tc : tc + 1;
    const n = NAME[T];
    if (fr === tr) return `${n} đi ngang sang cột ${file}`;
    const fw = red ? tr < fr : tr > fr;
    if ('NAB'.includes(T)) return `${n} ${fw ? 'tiến' : 'lùi'} sang cột ${file}`;
    return `${n} ${fw ? 'tiến' : 'lùi'} ${Math.abs(tr - fr)} bước`;
  }

  function reason(b, m, s) {
    const [f, t] = m, T = b[f].toUpperCase(), cap = b[t], nb = make(b, m), o = opp(s);
    if (!legal(nb, o).length) return 'Chiếu hết, thắng ván!';
    const out = [];
    if (cap) out.push('ăn ' + NAME[cap.toUpperCase()] + ' của đối phương');
    if (inCheck(nb, o)) out.push('chiếu Tướng, buộc đối phương phải đỡ');
    if (!cap && threatened(b, f, s) && !threatened(nb, t, s)) out.push('đưa ' + NAME[T] + ' ra khỏi chỗ đang bị dọa');
    if (!out.length) {
      const r = (f / 9) | 0, back = s === 'r' ? r >= 7 : r <= 2;
      if ('RNC'.includes(T) && back) out.push('đưa quân ra trận, tăng sức tấn công');
      else if (T === 'P') out.push('đẩy Tốt lên; Tốt qua sông mạnh gấp đôi');
      else out.push('giữ thế cờ an toàn và chuẩn bị tấn công');
    }
    const txt = out.join(', ');
    return txt[0].toUpperCase() + txt.slice(1) + '.';
  }

  root.XQ = { START, parse, place, enc, dec, gen, legal, make, inCheck, attacked, best, threatened, nota, notaCN, HANP, words, reason, evalB, isRed, opp, NAME, MATE };
})(typeof window !== 'undefined' ? window : globalThis);
