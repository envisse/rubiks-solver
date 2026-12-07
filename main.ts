import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const BASIC = [
[[3, 0, 1, 2, 4, 5, 6, 7], [0, 0, 0, 0, 0, 0, 0, 0], [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
[[4, 1, 2, 0, 7, 5, 6, 3], [2, 0, 0, 1, 1, 0, 0, 2], [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
[[1, 5, 2, 3, 0, 4, 6, 7], [1, 2, 0, 0, 2, 1, 0, 0], [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]],
[[0, 1, 2, 3, 5, 6, 7, 4], [0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
[[0, 2, 6, 3, 4, 1, 5, 7], [0, 1, 2, 0, 0, 2, 1, 0], [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
[[0, 1, 3, 7, 4, 5, 2, 6], [0, 0, 1, 2, 0, 0, 2, 1], [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1]],
];
function mul(a, b) {
const cp = [], co = [], ep = [], eo = [];
for (let i = 0; i < 8; i++) {
const x = a[1][b[0][i]], y = b[1][i];
cp[i] = a[0][b[0][i]];
co[i] = x < 3 ? (y < 3 ? (x + y) % 3 : (x + y) % 3 + 3) : (y < 3 ? ((x - y) % 3 + 3) % 3 + 3 : ((x - y) % 3 + 3) % 3);
}
for (let i = 0; i < 12; i++) { ep[i] = a[2][b[2][i]]; eo[i] = (a[3][b[2][i]] + b[3][i]) % 2; }
return [cp, co, ep, eo];
}
const MOVES = [];
for (let f = 0; f < 6; f++) { let c = BASIC[f]; for (let p = 0; p < 3; p++) { MOVES.push(c); c = mul(c, BASIC[f]); } }
const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
const getTwist = (co) => { let r = 0; for (let i = 0; i < 7; i++) r = r * 3 + co[i]; return r; };
const setTwist = (t) => { const co = []; let s = 0; for (let i = 6; i >= 0; i--) { co[i] = t % 3; s += co[i]; t = (t / 3) | 0; } co[7] = (15 - s) % 3; return co; };
const getFlip = (eo) => { let r = 0; for (let i = 0; i < 11; i++) r = r * 2 + eo[i]; return r; };
const setFlip = (f) => { const eo = []; let s = 0; for (let i = 10; i >= 0; i--) { eo[i] = f & 1; s += eo[i]; f >>= 1; } eo[11] = s & 1; return eo; };
const getSlice = (ep) => { let s = 0, x = 0; for (let j = 11; j >= 0; j--) if (ep[j] >= 8) { s += C(11 - j, x + 1); x++; } return s; };
const setSlice = (idx) => {
const ep = new Array(12).fill(-1); let x = 3;
for (let j = 0; j < 12; j++) { if (idx >= C(11 - j, x + 1)) { ep[j] = 8 + x; idx -= C(11 - j, x + 1); x--; } }
let o = 0; for (let j = 0; j < 12; j++) if (ep[j] < 0) ep[j] = o++;
return ep;
};
const permIdx = (a, n) => { let r = 0; for (let i = 0; i < n; i++) { let c = 0; for (let j = i + 1; j < n; j++) if (a[j] < a[i]) c++; r = r * (n - i) + c; } return r; };
const permSet = (idx, n) => { const d = []; for (let i = n - 1; i >= 0; i--) { d[i] = idx % (n - i); idx = (idx / (n - i)) | 0; } const av = [...Array(n).keys()]; return d.map((x) => av.splice(x, 1)[0]); };
const id8 = [0, 1, 2, 3, 4, 5, 6, 7], z8 = [0, 0, 0, 0, 0, 0, 0, 0], id12 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], z12 = new Array(12).fill(0);
const ID = [id8, z8, id12, z12];
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function inv(c) { const cp = [], co = [], ep = [], eo = []; for (let i = 0; i < 8; i++) { cp[c[0][i]] = i; co[c[0][i]] = (3 - c[1][i]) % 3; } for (let i = 0; i < 12; i++) { ep[c[2][i]] = i; eo[c[2][i]] = c[3][i]; } return [cp, co, ep, eo]; }
const NT = 2187, NF = 2048, NS = 495, NP = 40320;
const twistMove = new Uint16Array(NT * 18), flipMove = new Uint16Array(NF * 18), sliceMove = new Uint16Array(NS * 18), cpMove = new Uint16Array(NP * 18);
for (let i = 0; i < NT; i++) { const c = [id8, setTwist(i), id12, z12]; for (let m = 0; m < 18; m++) twistMove[i * 18 + m] = getTwist(mul(c, MOVES[m])[1]); }
for (let i = 0; i < NF; i++) { const c = [id8, z8, id12, setFlip(i)]; for (let m = 0; m < 18; m++) flipMove[i * 18 + m] = getFlip(mul(c, MOVES[m])[3]); }
for (let i = 0; i < NS; i++) { const c = [id8, z8, setSlice(i), z12]; for (let m = 0; m < 18; m++) sliceMove[i * 18 + m] = getSlice(mul(c, MOVES[m])[2]); }
for (let i = 0; i < NP; i++) { const c = [permSet(i, 8), z8, id12, z12]; for (let m = 0; m < 18; m++) cpMove[i * 18 + m] = permIdx(mul(c, MOVES[m])[0], 8); }
const S_URF3 = [[0, 4, 5, 1, 3, 7, 6, 2], [1, 2, 1, 2, 2, 1, 2, 1], [1, 8, 5, 9, 3, 11, 7, 10, 0, 4, 6, 2], [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1]];
const S_F2 = [[5, 4, 7, 6, 1, 0, 3, 2], z8, [6, 5, 4, 7, 2, 1, 0, 3, 9, 8, 11, 10], z12];
const S_U4 = [[3, 0, 1, 2, 7, 4, 5, 6], z8, [3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10], [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1]];
const S_LR2 = [[1, 0, 3, 2, 5, 4, 7, 6], [3, 3, 3, 3, 3, 3, 3, 3], [2, 1, 0, 3, 6, 5, 4, 7, 9, 8, 11, 10], z12];
const SYM = [];
{ let c = ID; for (let a = 0; a < 2; a++) { for (let b = 0; b < 4; b++) { for (let d = 0; d < 2; d++) { SYM.push(c); c = mul(c, S_LR2); } c = mul(c, S_U4); } c = mul(c, S_F2); } }
const SINV = SYM.map((s) => SYM.findIndex((t) => eq(mul(s, t), ID)));
const conj = (c, s) => mul(mul(SYM[SINV[s]], c), SYM[s]);
const twistConj = new Uint16Array(NT * 16);
for (let t = 0; t < NT; t++) { const c = [id8, setTwist(t), id12, z12]; for (let s = 0; s < 16; s++) twistConj[t * 16 + s] = getTwist(conj(c, s)[1]); }
const NFS = NF * NS;
const fsClass = new Int32Array(NFS).fill(-1), fsSym = new Uint8Array(NFS), fsRep = [], selfList = [];
for (let i = 0; i < NFS; i++) {
if (fsClass[i] >= 0) continue;
const cls = fsRep.length; fsRep.push(i);
const c = [id8, z8, setSlice((i / NF) | 0), setFlip(i % NF)], l = [];
for (let s = 0; s < 16; s++) {
const d = conj(c, s), j = getSlice(d[2]) * NF + getFlip(d[3]);
if (j === i && s) l.push(s);
if (fsClass[j] < 0) { fsClass[j] = cls; fsSym[j] = SINV[s]; }
}
selfList.push(l);
}
const NC = fsRep.length, N1 = NC * NT;
const clsMove = new Int32Array(NC * 18), clsSym = new Uint8Array(NC * 18);
for (let c = 0; c < NC; c++) for (let m = 0; m < 18; m++) { const fs = sliceMove[((fsRep[c] / NF) | 0) * 18 + m] * NF + flipMove[(fsRep[c] % NF) * 18 + m]; clsMove[c * 18 + m] = fsClass[fs]; clsSym[c * 18 + m] = fsSym[fs]; }
const TMC = new Uint16Array(NT * 18 * 16);
for (let t = 0; t < NT; t++) for (let m = 0; m < 18; m++) { const t1 = twistMove[t * 18 + m]; for (let s = 0; s < 16; s++) TMC[(m * 16 + s) * NT + t] = twistConj[t1 * 16 + s]; }
const P1 = new Uint8Array((N1 + 3) >> 2).fill(255);
const get1 = (i) => (P1[i >> 2] >> ((i & 3) << 1)) & 3;
const put1 = (i, v) => { P1[i >> 2] &= ~(3 << ((i & 3) << 1)); P1[i >> 2] |= v << ((i & 3) << 1); };
function set1(c, t, v) {
const b = c * NT; put1(b + t, v); let n = 1;
for (const s of selfList[c]) { const t2 = twistConj[t * 16 + s]; if (get1(b + t2) === 3) { put1(b + t2, v); n++; } }
return n;
}
{
let filled = set1(0, 0, 0), d = 0, last = 1;
const rb = new Int32Array(18), tbse = new Int32Array(18);
while (filled < N1 && d < 9) {
let n = 0; const v = d % 3, v1 = (d + 1) % 3;
const fwd = last * 18 < (N1 - filled) * 4;
for (let c = 0; c < NC; c++) {
const b = c * NT;
for (let m = 0; m < 18; m++) { rb[m] = clsMove[c * 18 + m] * NT; tbse[m] = (m * 16 + clsSym[c * 18 + m]) * NT; }
for (let t = 0; t < NT; t++) {
const i = b + t, byte = P1[i >> 2];
if (fwd) {
if (byte === 255 && (i & 3) === 0 && t + 3 < NT) { t += 3; continue; }
if (((byte >> ((i & 3) << 1)) & 3) !== v) continue;
for (let m = 0; m < 18; m++) {
const j = rb[m] + TMC[tbse[m] + t];
if (((P1[j >> 2] >> ((j & 3) << 1)) & 3) === 3) n += set1(rb[m] / NT, j - rb[m], v1);
}
} else {
if (byte !== 255 && (byte & 0x55 & (byte >> 1)) === 0 && (i & 3) === 0 && t + 3 < NT) { t += 3; continue; }
if (((byte >> ((i & 3) << 1)) & 3) !== 3) continue;
for (let m = 0; m < 18; m++) {
const j = rb[m] + TMC[tbse[m] + t];
if (((P1[j >> 2] >> ((j & 3) << 1)) & 3) === v) { n += set1(c, t, v1); break; }
}
}
}
}
filled += n; d++; last = n;
if (n === 0) break;
}
}
for (let i = 0; i < P1.length; i++) { const b = P1[i]; P1[i] = b ^ ((b & (b >> 1) & 0x55) << 1); }
const cpClass = new Int32Array(NP).fill(-1), cpSym = new Uint8Array(NP), cpRep = [], cpSelf = [];
for (let i = 0; i < NP; i++) {
if (cpClass[i] >= 0) continue;
const cls = cpRep.length; cpRep.push(i);
const c = [permSet(i, 8), z8, id12, z12], l = [];
for (let s = 0; s < 16; s++) { const j = permIdx(conj(c, s)[0], 8); if (j === i && s) l.push(s); if (cpClass[j] < 0) { cpClass[j] = cls; cpSym[j] = SINV[s]; } }
cpSelf.push(l);
}
const NCC = cpRep.length, PC = new Uint8Array(NCC * NT).fill(255);
{
const setc = (c, t, d) => { const b = c * NT; if (PC[b + t] !== 255) return 0; PC[b + t] = d; let n = 1; for (const s of cpSelf[c]) { const t2 = twistConj[t * 16 + s]; if (PC[b + t2] === 255) { PC[b + t2] = d; n++; } } return n; };
let d = 0, n = setc(0, 0, 0), filled = n; const NPC = NCC * NT;
while (n) {
const fwd = n * 18 < (NPC - filled) * 4;
n = 0;
for (let c = 0; c < NCC; c++) {
const p = cpRep[c], b = c * NT;
for (let t = 0; t < NT; t++) {
const x = PC[b + t];
if (fwd) {
if (x !== d) continue;
for (let m = 0; m < 18; m++) { const p2 = cpMove[p * 18 + m]; n += setc(cpClass[p2], twistConj[twistMove[t * 18 + m] * 16 + cpSym[p2]], d + 1); }
} else {
if (x !== 255) continue;
for (let m = 0; m < 18; m++) { const p2 = cpMove[p * 18 + m]; if (PC[cpClass[p2] * NT + twistConj[twistMove[t * 18 + m] * 16 + cpSym[p2]]] === d) { n += setc(c, t, d + 1); break; } }
}
}
}
filled += n; d++;
}
}
const P2M = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const epMove = new Uint16Array(NP * 18), spMove = new Uint8Array(24 * 18);
for (let i = 0; i < NP; i++) { const e = permSet(i, 8).concat([8, 9, 10, 11]); for (const m of P2M) epMove[i * 18 + m] = permIdx(mul([id8, z8, e, z12], MOVES[m])[2], 8); }
for (let i = 0; i < 24; i++) { const e = id8.concat(permSet(i, 4).map((x) => x + 8)); for (const m of P2M) spMove[i * 18 + m] = permIdx(mul([id8, z8, e, z12], MOVES[m])[2].slice(8).map((x) => x - 8), 4); }
function bfs2(mv) {
const T = new Uint8Array(NP * 24).fill(255); T[0] = 0; let d = 0, n = 1;
while (n) { n = 0; for (let i = 0; i < NP * 24; i++) if (T[i] === d) { const a = (i / 24) | 0, b = i % 24; for (const m of P2M) { const j = mv[a * 18 + m] * 24 + spMove[b * 18 + m]; if (T[j] === 255) { T[j] = d + 1; n++; } } } d++; }
return T;
}
const PCS = bfs2(cpMove), PES = bfs2(epMove);
const FCS = new Uint32Array(NFS); for (let i = 0; i < NFS; i++) FCS[i] = fsClass[i] * NT * 16 + fsSym[i];
const CCS = new Int32Array(NP); for (let i = 0; i < NP; i++) CCS[i] = cpClass[i] * NT * 16 + cpSym[i];
const PCX = (cp, tw) => { const x = CCS[cp], s = x & 15; return PC[(x - s) / 16 + twistConj[tw * 16 + s]]; };
const idx1 = (fl, sl, tw) => { const x = FCS[sl * NF + fl], s = x & 15; return (x - s) / 16 + twistConj[tw * 16 + s]; };
const dec = (p, v) => { const x = (v - p % 3 + 3) % 3; return x === 0 ? p : x === 1 ? p + 1 : p - 1; };
function dist1(fl, sl, tw) {
let d = 0;
for (;;) {
if (fl === 0 && sl === 0 && tw === 0) return d;
const v = get1(idx1(fl, sl, tw)), w = (v + 2) % 3;
let m = 0;
for (; m < 18; m++) { const f2 = flipMove[fl * 18 + m], s2 = sliceMove[sl * 18 + m], t2 = twistMove[tw * 18 + m]; if (get1(idx1(f2, s2, t2)) === w) { fl = f2; sl = s2; tw = t2; break; } }
if (m === 18) return d + 10;
d++;
}
}
function bfsPair(ma, na, mb, nb) {
const T = new Uint8Array(na * nb).fill(255); T[0] = 0; let d = 0, n = 1;
while (n) { n = 0; for (let i = 0; i < na * nb; i++) if (T[i] === d) { const x = (i / nb) | 0, y = i - x * nb; for (let m = 0; m < 18; m++) { const j = ma[x * 18 + m] * nb + mb[y * 18 + m]; if (T[j] === 255) { T[j] = d + 1; n++; } } } d++; }
return T;
}
const TS = bfsPair(twistMove, NT, sliceMove, NS), FS = bfsPair(flipMove, NF, sliceMove, NS);
const S3 = S_URF3, S3i = mul(S3, S3);
const AX = [ID, S3, S3i], AXI = [ID, S3i, S3];
const MV = AX.map((S, k) => MOVES.map((M) => MOVES.findIndex((g) => eq(mul(mul(AXI[k], M), S), g))));
const MVR = MV.map((r) => { const o = []; r.forEach((g, M) => { o[g] = M; }); return o; });
const MX = [0, 1, 2].map((k) => [0, 1, 2].map((j) => new Uint8Array(MVR[k].map((M) => MV[(k + j) % 3][M]))));
let nodes = 0, budget = 0, best = null, bestLen = 99, VW = null, XB = null, XC = null;
const path = new Int8Array(40);
const FM = new Int8Array(18).map((_, m) => (m / 3) | 0);
const Af = new Int32Array(40), As = new Int32Array(40), At = new Int32Array(40), Ac = new Int32Array(40), Ah = new Int32Array(40);
const Bf = new Int32Array(40), Bs = new Int32Array(40), Bt = new Int32Array(40), Bh = new Int32Array(40);
const Cf = new Int32Array(40), Cs = new Int32Array(40), Ct = new Int32Array(40), Ch = new Int32Array(40);
function record(len) {
let mv = Array.from(path.slice(0, len)).map((g) => MVR[VW.k][g]);
if (VW.inv) mv = mv.reverse().map((m) => m - (m % 3) + 2 - (m % 3));
best = mv; bestLen = len;
}
function p2(cp, ep, sp, d, mx, last) {
nodes++;
if (cp === 0 && ep === 0 && sp === 0) return d;
const h = Math.max(PCS[cp * 24 + sp], PES[ep * 24 + sp]);
if (d + h > mx) return -1;
for (let i = 0; i < 10; i++) {
const m = P2M[i], f = (m / 3) | 0;
if (f === last || f === last - 3) continue;
path[d] = m;
const r = p2(cpMove[cp * 18 + m], epMove[ep * 18 + m], spMove[sp * 18 + m], d + 1, mx, f);
if (r >= 0) return r;
}
return -1;
}
function p1(d, rem, last) {
nodes++;
if (rem === 0) {
if (d > 0) { const lm = path[d - 1], f = (lm / 3) | 0; if (lm % 3 === 1 || f === 0 || f === 3) return; }
let e = VW.c[2];
for (let i = 0; i < d; i++) { const M = MOVES[path[i]][2]; const n = []; for (let j = 0; j < 12; j++) n[j] = e[M[j]]; e = n; }
const ep = permIdx(e, 8), sp = permIdx(e.slice(8).map((x) => x - 8), 4), cp = Ac[d];
const mx = bestLen - 1, h2 = Math.max(PCS[cp * 24 + sp], PES[ep * 24 + sp]);
for (let b = d + h2; b <= mx; b++) { const r = p2(cp, ep, sp, d, b, d > 0 ? (path[d - 1] / 3) | 0 : -9); if (r >= 0) { record(r); break; } }
return;
}
const e = d + 1, tb = bestLen - 1 - e, ha = Ah[d];
const af = Af[d] * 18, as = As[d] * 18, at = At[d] * 18, ac = Ac[d] * 18, bf = Bf[d] * 18, bs = Bs[d] * 18, bt = Bt[d] * 18, cf = Cf[d] * 18, cs = Cs[d] * 18, ct = Ct[d] * 18;
for (let m = 0; m < 18; m++) {
const f = FM[m];
if (f === last || f === last - 3) continue;
const sl = sliceMove[as + m], tw = twistMove[at + m];
const q1 = TS[tw * NS + sl];
if (q1 >= rem) continue;
const fl = flipMove[af + m];
if (FS[fl * NS + sl] >= rem) continue;
const cp = cpMove[ac + m];
if (PCX(cp, tw) > tb) continue;
const gb = XB[m], sb = sliceMove[bs + gb], tb2 = twistMove[bt + gb];
if (TS[tb2 * NS + sb] > tb) continue;
const fb = flipMove[bf + gb];
if (FS[fb * NS + sb] > tb) continue;
const gc = XC[m], sc = sliceMove[cs + gc], tc = twistMove[ct + gc];
if (TS[tc * NS + sc] > tb) continue;
const fc = flipMove[cf + gc];
if (FS[fc * NS + sc] > tb) continue;
const h = dec(ha, get1(idx1(fl, sl, tw)));
if (h >= rem) continue;
Af[e] = fl; As[e] = sl; At[e] = tw; Ac[e] = cp; Ah[e] = h; Bf[e] = fb; Bs[e] = sb; Bt[e] = tb2; Cf[e] = fc; Cs[e] = sc; Ct[e] = tc;
path[d] = m;
p1(e, rem - 1, f);
if ((nodes > budget && best) || d + rem >= bestLen) return;
}
}
function twoPhase(cube, nb) {
nodes = 0; budget = nb; best = null; bestLen = 31;
const views = [];
for (let v = 0; v < 6; v++) {
const k = v % 3, isInv = v >= 3, base = isInv ? inv(cube) : cube;
const ax = [0, 1, 2].map((j) => mul(mul(AXI[(k + j) % 3], base), AX[(k + j) % 3]));
const co = ax.map((a) => [getFlip(a[3]), getSlice(a[2]), getTwist(a[1])]);
views.push({ c: ax[0], k, inv: isInv, ax, co, h: co.map((x) => dist1(...x)), cp: permIdx(ax[0][0], 8) });
}
for (let d1 = 0; d1 < bestLen && bestLen > 14 && (nodes <= budget || !best); d1++) {
for (const V of views) {
if (V.h[0] > d1) continue;
VW = V; XB = MX[V.k][1]; XC = MX[V.k][2];
[Af[0], As[0], At[0]] = V.co[0]; [Bf[0], Bs[0], Bt[0]] = V.co[1]; [Cf[0], Cs[0], Ct[0]] = V.co[2];
Ac[0] = V.cp; Ah[0] = V.h[0]; Bh[0] = V.h[1]; Ch[0] = V.h[2];
p1(0, d1, -9);
if ((nodes > budget && best) || d1 >= bestLen) break;
}
}
return best;
}
const FACES = 'URFDLB';
const fi = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CF = [[fi('U', 9), fi('R', 1), fi('F', 3)], [fi('U', 7), fi('F', 1), fi('L', 3)], [fi('U', 1), fi('L', 1), fi('B', 3)], [fi('U', 3), fi('B', 1), fi('R', 3)], [fi('D', 3), fi('F', 9), fi('R', 7)], [fi('D', 1), fi('L', 9), fi('F', 7)], [fi('D', 7), fi('B', 9), fi('L', 7)], [fi('D', 9), fi('R', 9), fi('B', 7)]];
const EF = [[fi('U', 6), fi('R', 2)], [fi('U', 8), fi('F', 2)], [fi('U', 4), fi('L', 2)], [fi('U', 2), fi('B', 2)], [fi('D', 6), fi('R', 8)], [fi('D', 2), fi('F', 8)], [fi('D', 4), fi('L', 8)], [fi('D', 8), fi('B', 8)], [fi('F', 6), fi('R', 4)], [fi('F', 4), fi('L', 6)], [fi('B', 6), fi('L', 4)], [fi('B', 4), fi('R', 6)]];
const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'], EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
function fromFacelets(s) {
const cp = [], co = [], ep = [], eo = [];
for (let i = 0; i < 8; i++) {
let o = 0; while (s[CF[i][o]] !== 'U' && s[CF[i][o]] !== 'D') o++;
const a = s[CF[i][o]], b = s[CF[i][(o + 1) % 3]], c = s[CF[i][(o + 2) % 3]];
cp[i] = CC.findIndex((x) => x[0] === a && x[1] === b && x[2] === c); co[i] = o;
}
for (let i = 0; i < 12; i++) {
const a = s[EF[i][0]], b = s[EF[i][1]];
let j = EC.findIndex((x) => x[0] === a && x[1] === b), o = 0;
if (j < 0) { j = EC.findIndex((x) => x[0] === b && x[1] === a); o = 1; }
ep[i] = j; eo[i] = o;
}
return [cp, co, ep, eo];
}
const moveName = (m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const ids = readdirSync(I).sort();
let left = 3e7;
ids.forEach((id, i) => {
const cube = fromFacelets(readFileSync(`${I}/${id}/cube.txt`, 'utf8').trim());
const mv = twoPhase(cube, left / (ids.length - i));
left -= nodes;
mkdirSync(`${O}/${id}`, { recursive: true });
writeFileSync(`${O}/${id}/solution.txt`, mv.map(moveName).join(' ') + '\n');
});