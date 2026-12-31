// Árvores da vila: só as que estão perto da câmara têm a copa toda; as outras são a versão leve. Escolhe-se árvore a árvore, não quarteirão a quarteirão.
import { THREE } from './util.js';
const PERTO = 40, ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
export class Arvores {
  constructor(w) { this.w = w; this.E = []; this.x = this.z = 1e9; }
  // leves: as folhas de instâncias leves de uma espécie; geo: a copa toda
  junta(leves, geo, far) {
    const A = [], C = new THREE.Color(); for (const q of leves) for (let i = 0; i < q.count; i++) { const M = new THREE.Matrix4(); q.getMatrixAt(i, M); q.getColorAt(i, C); A.push({ x: M.elements[12], z: M.elements[14], M, c: C.clone(), q, i, p: 0 }); }
    const N = Math.min(A.length, 90), m = new THREE.InstancedMesh(geo, leves[0].material, N); m.setColorAt(0, C.set(1, 1, 1)); m.count = 0; m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), PERTO + 14); this.w.group.add(m); this.E.push({ A, m, N, n: -1 }); return m;
  }
  passo(p, R = PERTO) {
    if (Math.abs(p.x - this.x) + Math.abs(p.z - this.z) < 2.5 && R === this.R) return; this.x = p.x; this.z = p.z; this.R = R;
    for (const e of this.E) { const L = []; for (const a of e.A) { const d = (a.x - p.x) ** 2 + (a.z - p.z) ** 2, r = R + (a.p ? 3 : 0); if (d < r * r) L.push(a); a.d = d; } if (L.length > e.N) { L.sort((a, b) => a.d - b.d); L.length = e.N; }
      const S = new Set(L); let muda = 0; for (const a of e.A) if (a.p && !S.has(a)) { a.p = 0; a.q.setMatrixAt(a.i, a.M); a.q.instanceMatrix.needsUpdate = true; muda = 1; } for (const a of L) if (!a.p) { a.p = 1; a.q.setMatrixAt(a.i, ZERO); a.q.instanceMatrix.needsUpdate = true; muda = 1; }
      e.m.visible = L.length > 0; e.m.boundingSphere.center.set(p.x, L[0]?.M.elements[13] ?? 0, p.z); if (!muda) continue; L.forEach((a, i) => { e.m.setMatrixAt(i, a.M); e.m.setColorAt(i, a.c); }); e.m.count = L.length; e.m.instanceMatrix.needsUpdate = e.m.instanceColor.needsUpdate = true; }
  }
}
